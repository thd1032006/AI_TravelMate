'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const AI_STATE_VERSION = (typeof API !== 'undefined' && API.AI_STATE_VERSION) || 'v2.0-fresh';
  if (typeof API?.ensureFreshAiClientState === 'function') {
    API.ensureFreshAiClientState();
  }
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
  const statusLabels = {
    planning: 'Đang lên kế hoạch', completed: 'Đã hoàn thành', upcoming: 'Sắp khởi hành',
    ongoing: 'Đang diễn ra', cancelled: 'Đã hủy'
  };
  const nameKey = value => String(value || '').normalize('NFD').replace(/\p{Mark}/gu, '').replace(/đ/gi, 'd').toLowerCase().trim();
  const nav = (tag, label, className) => element(tag, label, className);
  const iconP = (iconClass, text, className) => {
    const node = nav('p', null, className);
    const icon = nav('i', null, iconClass);
    icon.setAttribute('aria-hidden', 'true');
    node.append(icon, nav('span', ' ' + text));
    return node;
  };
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
  let activeGenerationToken = 0;
  let inlineEditorState = null;
  let inlinePlaceSearchVersion = 0;
  let unlocatedNoticeId = null;
  let localRevision = 0;
  let storageNotice = '';
  let queuedPlace = null;
  let activityEditor = null;
  let revision;
  let map;
  let transportMode = 'car';
  let lastSyncedPlanRef = null;
  let aiTipTimer = null;
  let routeLegsByKey = new Map();
  const MAX_UNDO = 30;
  let undoStack = [];
  let lastSavedSnapshot = null;
  let inlineChatMessages = [];
  let inlineChatPending = null;
  let inlineChatBusy = false;
  let inlineChatCollapsed = false;
  let inlineChatTripKey = '';
  const virtualDraftKey = 'travel-trip:planner-virtual:' + scope;

  function clonePlanSnapshot(plan) {
    if (!plan) return null;
    try { return JSON.parse(JSON.stringify(plan)); } catch { return null; }
  }

  function pushUndo(planBefore) {
    const snap = clonePlanSnapshot(planBefore);
    if (!snap) return;
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }

  function undoLastEdit() {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    inlineEditorState = null;
    durationPreviewState = null;
    if (mode === 'proposal') {
      proposal = M.normalize(prev);
      render();
      saveVirtualDraft();
      status('Đã hoàn tác thao tác gần nhất.');
      return;
    }
    current = M.normalize(prev);
    dirty = !!activeTripId;
    keepWork();
    render();
    status('Đã hoàn tác thao tác gần nhất.');
  }

  async function discardUnsavedChanges() {
    if (!lastSavedSnapshot || !activeTripId) return;
    if (typeof window.appConfirm === 'function') {
      const ok = await window.appConfirm('Hủy toàn bộ thay đổi chưa lưu và quay lại phiên bản đã lưu gần nhất?', {
        title: 'Hủy thay đổi chưa lưu',
        confirmText: 'Khôi phục bản đã lưu',
        danger: true
      });
      if (!ok) return;
    }
    undoStack = [];
    inlineEditorState = null;
    durationPreviewState = null;
    current = M.normalize(clonePlanSnapshot(lastSavedSnapshot));
    dirty = false;
    fault = null;
    write(sessionStorage, pendingKey(), null);
    render();
    status('Đã khôi phục về phiên bản đã lưu gần nhất.');
  }

  function saveVirtualDraft() {
    if (activeTripId) return;
    const hasProposal = mode === 'proposal' && Array.isArray(proposal?.days) && proposal.days.length > 0;
    const hasUnsavedCurrent = mode === 'edit' && Array.isArray(current?.days) && current.days.length > 0;
    if (!hasProposal && !hasUnsavedCurrent) return;
    let formSnap = null;
    try { formSnap = readForm(false); } catch { formSnap = null; }
    const snapshot = {
      mode,
      activeDay,
      requestId,
      proposal: hasProposal ? proposal : null,
      current: hasUnsavedCurrent ? current : null,
      form: formSnap,
      updatedAt: Date.now()
    };
    write(sessionStorage, virtualDraftKey, snapshot);
    write(localStorage, virtualDraftKey, snapshot);
  }

  function clearVirtualDraft() {
    write(sessionStorage, virtualDraftKey, null);
    write(localStorage, virtualDraftKey, null);
  }
  let lastWeatherKey = '';
  let tourismTypes = [];
  let selectedInterests = new Set();
  let preservedExtras = { participants: 2, travelPace: 'Cân bằng', transport: '', avoid: [], notes: '' };
  const uploaded = new Map();
  const primaryStop = {
    _input: $('primary-destination'),
    _scopeBox: $('primary-destination-scope'),
    _scopeState: { scopeMode: 'all', formerCodes: [], unitId: null, userTouched: false }
  };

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

  function durationLabel(plan) {
    return plan.duration === 1 ? '1 ngày (trong ngày)' : plan.duration + ' ngày ' + (plan.duration - 1) + ' đêm';
  }

  function routeLabel(plan) {
    const stops = plan.destinations.map(stop => stop.name);
    if (plan.endingLocation && plan.endingLocation !== stops.at(-1)) stops.push(plan.endingLocation);
    return [plan.startingLocation, ...stops].filter(Boolean).join(' → ');
  }

  function costLabel(days) {
    const { known, unknown, total } = M.costs(days);
    return (known ? money(total) : 'Chưa nhập') + (unknown ? ' · ' + unknown + ' hoạt động chưa có chi phí' : '');
  }

  function resolveAdminUnitClient(name) {
    return window.VietnamAdmin2025?.resolve?.(name) || null;
  }

  function stripProvincePrefix(value) {
    return nameKey(value).replace(/^(?:tinh|thanh pho|tp)\s+/, '').trim();
  }

  function getProvinceDirectory() {
    const units = window.VietnamAdmin2025?.UNITS || [];
    const byId = new Map((catalogue || []).map(item => [Number(item.id), item]));
    const entries = [];
    const seen = new Set();

    for (const unit of units) {
      const cat = byId.get(Number(unit.destinationId));
      const name = cat?.name || unit.name;
      const coreName = name.replace(/^(?:TP\.?\s*|Thành phố\s+|Tỉnh\s+)/i, '').trim();
      const key = stripProvincePrefix(name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      entries.push({
        destinationId: unit.destinationId,
        adminCode: unit.adminCode,
        name,
        coreName,
        officialName: unit.officialName || name
      });
    }

    // Fallback when only catalogue is available
    if (!entries.length) {
      for (const item of (catalogue || []).slice(0, 34)) {
        const key = stripProvincePrefix(item.name);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        entries.push({
          destinationId: item.id,
          adminCode: item.admin_code || null,
          name: item.name,
          coreName: item.name.replace(/^(?:TP\.?\s*|Thành phố\s+|Tỉnh\s+)/i, '').trim(),
          officialName: item.official_name || item.name
        });
      }
    }
    return entries;
  }

  function resolveCurrent34Province(rawValue) {
    const q = stripProvincePrefix(rawValue);
    if (!q) return null;
    const directory = getProvinceDirectory();
    const direct = directory.find(item =>
      stripProvincePrefix(item.name) === q || stripProvincePrefix(item.officialName) === q
    );
    if (direct) return direct;
    if (['hcm', 'tphcm', 'sai gon'].includes(q)) {
      return directory.find(item => Number(item.destinationId) === 28) || null;
    }
    // Smart former-province support (e.g. "Hà Nam" -> Ninh Bình, "Quảng Nam" -> Đà Nẵng, etc.)
    const adminMatch = resolveAdminUnitClient(rawValue);
    if (adminMatch?.unit) {
      const matchedEntry = directory.find(item => Number(item.destinationId) === Number(adminMatch.unit.destinationId));
      if (matchedEntry) {
        return {
          ...matchedEntry,
          ...(adminMatch.former ? { matchedFormer: adminMatch.former } : {})
        };
      }
    }
    return null;
  }

  function matchLocationSuggestions(rawQuery) {
    const directory = getProvinceDirectory();
    const qTrim = String(rawQuery || '').trim();
    const qLower = qTrim.toLocaleLowerCase('vi-VN');
    const qNorm = stripProvincePrefix(qTrim);
    const qFullNorm = nameKey(qTrim);

    if (!qNorm && !qFullNorm) {
      return [...directory].sort((a, b) => a.coreName.localeCompare(b.coreName, 'vi'));
    }

    const queryNorm = qNorm || qFullNorm;
    const hasAccentOrD = /[^\u0000-\u007f]/.test(qLower);
    const ranked = [];
    const seenDestIds = new Set();

    for (const item of directory) {
      const nameLower = item.name.toLocaleLowerCase('vi-VN');
      const coreLower = item.coreName.toLocaleLowerCase('vi-VN');
      const fullNorm = nameKey(item.name);
      const coreNorm = nameKey(item.coreName);
      const startsExact = nameLower.startsWith(qLower) || coreLower.startsWith(qLower);
      const startsNorm = fullNorm.startsWith(queryNorm) || coreNorm.startsWith(queryNorm);

      let tier = 0;
      if (startsExact) tier = 1;
      else if (!hasAccentOrD && startsNorm) tier = 2;
      else if (queryNorm.length >= 2) {
        if (hasAccentOrD) {
          const wordsExact = coreLower.split(/\s+/);
          if (wordsExact.some(w => w.startsWith(qLower))) tier = 3;
        } else {
          const wordsNorm = coreNorm.split(/\s+/);
          if (wordsNorm.some(w => w.startsWith(queryNorm))) tier = 3;
        }
      }

      if (tier > 0) {
        ranked.push({ ...item, _tier: tier });
        seenDestIds.add(Number(item.destinationId));
      }
    }

    // Match merged former provinces (e.g. typing "Hà Nam" suggests "Ninh Bình (bao gồm khu vực Hà Nam cũ)")
    const adminUnits = window.VietnamAdmin2025?.UNITS || [];
    if (queryNorm.length >= 3) {
      for (const unit of adminUnits) {
        if (!Array.isArray(unit.former) || !unit.former.length) continue;
        for (const former of unit.former) {
          const fNorm = stripProvincePrefix(former.name || '');
          const fLower = String(former.name || '').toLocaleLowerCase('vi-VN');
          if (!fNorm) continue;
          const hit = hasAccentOrD
            ? (fLower === qLower || fLower.startsWith(qLower))
            : (fNorm === queryNorm || fNorm.startsWith(queryNorm));
          if (!hit) continue;
          const dirItem = directory.find(d => Number(d.destinationId) === Number(unit.destinationId));
          if (!dirItem) continue;
          const isSameName = stripProvincePrefix(former.name) === stripProvincePrefix(dirItem.name);
          if (isSameName && seenDestIds.has(Number(dirItem.destinationId))) continue;
          ranked.push({
            ...dirItem,
            matchedFormer: former,
            displayLabel: isSameName ? dirItem.name : `${dirItem.name} (bao gồm khu vực ${former.name} cũ)`,
            _tier: (fNorm === queryNorm || fLower === qLower) ? 1.5 : 2.5
          });
          seenDestIds.add(Number(dirItem.destinationId));
          break;
        }
      }
    }

    ranked.sort((a, b) => a._tier - b._tier || a.coreName.localeCompare(b.coreName, 'vi'));
    return ranked.slice(0, 12);
  }

  function attachLocationAutocomplete(inputEl, dropdownEl, callbacks = {}) {
    if (!inputEl || !dropdownEl || inputEl._autocompleteReady) return;
    inputEl._autocompleteReady = true;
    const opts = typeof callbacks === 'function' ? { onSelect: callbacks } : callbacks;
    let activeIndex = -1;
    let currentItems = [];
    let suppressNextOpen = false;

    function closeDropdown() {
      dropdownEl.hidden = true;
      activeIndex = -1;
      inputEl.setAttribute?.('aria-expanded', 'false');
    }

    function selectItem(item) {
      suppressNextOpen = true;
      inputEl.value = item.name;
      inputEl.setCustomValidity?.('');
      closeDropdown();
      opts.onSelect?.(item);
      opts.onInput?.(inputEl.value);
      opts.onChange?.(inputEl.value);
      if (typeof Event === 'function' && typeof inputEl.dispatchEvent === 'function') {
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      suppressNextOpen = false;
    }

    function updateHighlight() {
      const options = [...(dropdownEl.children || [])].filter(node => node.classList?.contains('planner-autocomplete-item') || node.dataset?.index != null);
      options.forEach((opt, idx) => {
        const active = idx === activeIndex;
        opt.classList?.toggle?.('is-active', active);
        opt.setAttribute?.('aria-selected', String(active));
        if (active) opt.scrollIntoView?.({ block: 'nearest' });
      });
    }

    function openDropdown() {
      if (suppressNextOpen) {
        suppressNextOpen = false;
        return;
      }
      currentItems = matchLocationSuggestions(inputEl.value);
      activeIndex = -1;
      if (!currentItems.length) {
        const emptyNote = nav('div', `Không tìm thấy "${inputEl.value.trim()}" trong 34 tỉnh thành Việt Nam.`, 'planner-autocomplete-empty');
        dropdownEl.replaceChildren(emptyNote);
        dropdownEl.hidden = false;
        inputEl.setAttribute?.('aria-expanded', 'true');
        return;
      }

      const nodes = currentItems.map((item, idx) => {
        const opt = nav('button', null, 'planner-autocomplete-item');
        opt.type = 'button';
        opt.dataset.index = String(idx);
        opt.setAttribute('role', 'option');
        opt.setAttribute('aria-selected', 'false');
        opt.append(nav('span', item.displayLabel || item.name, 'planner-autocomplete-title'));
        opt.addEventListener('mousedown', event => {
          event.preventDefault?.();
          selectItem(item);
        });
        opt.addEventListener('click', event => {
          event.preventDefault?.();
          selectItem(item);
        });
        return opt;
      });
      dropdownEl.replaceChildren(...nodes);
      dropdownEl.hidden = false;
      inputEl.setAttribute?.('aria-expanded', 'true');
    }

    inputEl.setAttribute?.('role', 'combobox');
    inputEl.setAttribute?.('aria-autocomplete', 'list');
    inputEl.setAttribute?.('aria-expanded', 'false');
    inputEl._openAutocomplete = openDropdown;
    inputEl._closeAutocomplete = closeDropdown;

    inputEl.addEventListener('focus', openDropdown);
    inputEl.addEventListener('input', () => {
      opts.onInput?.(inputEl.value);
      openDropdown();
    });
    inputEl.addEventListener('change', () => {
      const resolved = resolveCurrent34Province(inputEl.value);
      if (resolved && inputEl.value.trim() !== resolved.name) {
        inputEl.value = resolved.name;
      }
      opts.onChange?.(inputEl.value);
    });
    inputEl.addEventListener('blur', () => {
      const resolved = resolveCurrent34Province(inputEl.value);
      if (resolved && inputEl.value.trim() !== resolved.name) {
        inputEl.value = resolved.name;
      }
      setTimeout(closeDropdown, 130);
    });
    inputEl.addEventListener('keydown', event => {
      if (dropdownEl.hidden) {
        if (event.key === 'ArrowDown') {
          openDropdown();
          event.preventDefault?.();
        }
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault?.();
        if (currentItems.length) {
          activeIndex = (activeIndex + 1) % currentItems.length;
          updateHighlight();
        }
      } else if (event.key === 'ArrowUp') {
        event.preventDefault?.();
        if (currentItems.length) {
          activeIndex = activeIndex <= 0 ? currentItems.length - 1 : activeIndex - 1;
          updateHighlight();
        }
      } else if (event.key === 'Enter' && activeIndex >= 0 && currentItems[activeIndex]) {
        event.preventDefault?.();
        selectItem(currentItems[activeIndex]);
      } else if (event.key === 'Escape') {
        closeDropdown();
      }
    });
  }

  function wholeProvinceLabel(unit) {
    if (!unit) return 'Toàn tỉnh/thành';
    const isCity = /^Thành phố\b/i.test(unit.officialName || '');
    return isCity ? `Toàn TP. ${unit.name.replace(/^TP\.\s*/i, '')}` : `Toàn tỉnh ${unit.name}`;
  }

  function refreshDestinationLabels() {
    const rows = [...$('destination-fields').children];
    rows.forEach((row, index) => {
      const labelSpan = row._labelSpan || row.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'Điểm đến ' + (index + 2);
      const fieldInput = row._input || row.querySelector('input');
      if (fieldInput) fieldInput.required = true;
      const controls = row._controls || row.querySelectorAll('button');
      if (controls[0]) controls[0].disabled = false;
      if (controls[1]) controls[1].disabled = index === rows.length - 1;
      if (controls[2]) controls[2].disabled = false;
    });
    $('add-destination').disabled = rows.length >= 13;
  }

  function renderScopeBox(row) {
    const scopeBox = row?._scopeBox;
    if (scopeBox) {
      scopeBox.hidden = true;
      scopeBox.replaceChildren();
    }
    const rawName = (row?._input?.value || '').trim();
    const resolved34 = resolveCurrent34Province(rawName);
    if (!row._scopeState || row._scopeState.unitId !== (resolved34?.destinationId || null)) {
      row._scopeState = {
        scopeMode: 'all',
        formerCodes: [],
        unitId: resolved34?.destinationId || null,
        userTouched: false
      };
    }
  }

  const ALLOWED_TRAVEL_STYLES = [
    'Khám phá & Danh thắng',
    'Biển đảo & Nghỉ dưỡng',
    'Ẩm thực & Chợ đêm',
    'Văn hóa, Di sản & Tâm linh',
    'Thiên nhiên, Núi rừng & Sinh thái',
    'Gia đình & Trải nghiệm nhẹ nhàng'
  ];
  const LEGACY_STYLE_MAP = {
    'Tham quan': 'Khám phá & Danh thắng',
    'Khám phá chuyên sâu': 'Khám phá & Danh thắng',
    'Bạn bè': 'Khám phá & Danh thắng',
    'Nghỉ dưỡng': 'Biển đảo & Nghỉ dưỡng',
    'Nghỉ dưỡng thư thái': 'Biển đảo & Nghỉ dưỡng',
    'Cặp đôi': 'Biển đảo & Nghỉ dưỡng',
    'Ẩm thực': 'Ẩm thực & Chợ đêm',
    'Văn hóa & Lễ hội': 'Văn hóa, Di sản & Tâm linh',
    'Thiên nhiên & Sinh thái': 'Thiên nhiên, Núi rừng & Sinh thái',
    'Gia đình': 'Gia đình & Trải nghiệm nhẹ nhàng',
    'Gia đình & Nhẹ nhàng': 'Gia đình & Trải nghiệm nhẹ nhàng'
  };
  const STYLE_EFFECT_NOTES = {
    'Khám phá & Danh thắng': '4–5 điểm/ngày (07:30–21:30), ưu tiên danh thắng & di sản biểu tượng (ECO, MOU, HER)',
    'Biển đảo & Nghỉ dưỡng': '2–3 điểm/ngày (từ 08:30), ưu tiên biển đảo, sông nước & nghỉ trưa/resort dài (SEA, RIV)',
    'Ẩm thực & Chợ đêm': 'Ưu tiên quán đặc sản thật, cà phê view & phố ẩm thực tối (URB, RIV, HER)',
    'Văn hóa, Di sản & Tâm linh': 'Ưu tiên di tích lịch sử, bảo tàng, chùa đền, lễ hội & làng nghề (HER, SPI, CRA)',
    'Thiên nhiên, Núi rừng & Sinh thái': 'Ưu tiên vườn quốc gia, núi đèo, hang động & sinh thái thời lượng dài (MOU, ECO, RIV)',
    'Gia đình & Trải nghiệm nhẹ nhàng': '3–4 điểm/ngày, kết thúc trước 20:30, ít đi bộ nặng (URB, SEA, CRA, ECO)'
  };
  const STYLE_TO_TOURISM_CODES = {
    'Khám phá & Danh thắng': ['ECO', 'MOU', 'HER'],
    'Biển đảo & Nghỉ dưỡng': ['SEA', 'RIV'],
    'Ẩm thực & Chợ đêm': ['URB', 'RIV', 'HER'],
    'Văn hóa, Di sản & Tâm linh': ['HER', 'SPI', 'CRA'],
    'Thiên nhiên, Núi rừng & Sinh thái': ['MOU', 'ECO', 'RIV'],
    'Gia đình & Trải nghiệm nhẹ nhàng': ['URB', 'SEA', 'CRA', 'ECO']
  };
  const TOURISM_CODE_LABELS = {
    SEA: 'Biển & Hải đảo',
    MOU: 'Núi & Cao nguyên',
    ECO: 'Khám phá & Sinh thái',
    HER: 'Di sản & Văn hóa',
    RIV: 'Sông nước & Miệt vườn',
    URB: 'Đô thị & Giải trí',
    SPI: 'Tâm linh & Tín ngưỡng',
    CRA: 'Làng nghề & Trải nghiệm'
  };

  function deriveInterestsFromStyles(styles = []) {
    const out = [];
    const seen = new Set();
    for (const s of styles) {
      for (const code of (STYLE_TO_TOURISM_CODES[s] || [])) {
        const label = TOURISM_CODE_LABELS[code] || code;
        if (!seen.has(label)) {
          seen.add(label);
          out.push(label);
        }
      }
    }
    return out;
  }

  function normalizeTravelStyles(values) {
    const rawList = Array.isArray(values)
      ? values
      : String(values || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
    const mapped = rawList.map(s => LEGACY_STYLE_MAP[s] || s);
    return [...new Set(mapped.filter(s => ALLOWED_TRAVEL_STYLES.includes(s)))];
  }

  function updateStyleEffectNote(selectedList = getSelectedTravelStyles()) {
    const noteEl = $('trip-style-effect-note');
    if (!noteEl) return;
    if (!selectedList.length) {
      noteEl.textContent = 'AI sẽ cân bằng hài hòa giữa tham quan, ẩm thực và nghỉ ngơi theo tuyến đường.';
      return;
    }
    const effects = selectedList.map(s => `${s} (${STYLE_EFFECT_NOTES[s] || ''})`).filter(Boolean);
    noteEl.textContent = 'Tác động lịch trình AI: ' + effects.join(' · ');
  }

  function getSelectedTravelStyles() {
    const group = $('trip-style-group');
    if (!group) return [];
    return [...(group.children || [])]
      .filter(btn => btn.getAttribute('aria-pressed') === 'true')
      .map(btn => btn.dataset?.style || btn.textContent.trim())
      .filter(s => ALLOWED_TRAVEL_STYLES.includes(s));
  }

  function setTravelStyles(values) {
    const selected = new Set(normalizeTravelStyles(values));
    if ($('trip-style')) $('trip-style').value = selected.size ? [...selected].join(', ') : 'Tiêu chuẩn';
    const group = $('trip-style-group');
    if (group) {
      [...(group.children || [])].forEach(btn => {
        const styleName = btn.dataset?.style || btn.textContent.trim();
        btn.setAttribute('aria-pressed', String(selected.has(styleName)));
      });
    }
    updateStyleEffectNote([...selected]);
  }

  function syncInterestsUI() {
    const container = $('trip-interests');
    if (!container) return;
    [...(container.children || [])].forEach(control => {
      const val = control.dataset?.value || control.textContent.trim();
      control.setAttribute('aria-pressed', String(selectedInterests.has(val)));
    });
  }

  function renderTourismInterests(types) {
    const container = $('trip-interests');
    const statusEl = $('trip-interests-status');
    if (!container) return;
    tourismTypes = Array.isArray(types) ? types : [];
    if (!tourismTypes.length) {
      container.replaceChildren();
      if (statusEl) {
        statusEl.textContent = 'Chưa có dữ liệu loại hình du lịch từ cơ sở dữ liệu.';
        statusEl.hidden = false;
      }
      return;
    }
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.hidden = true;
    }
    const buttons = tourismTypes.map(type => {
      const btn = nav('button', null, 'planner-interest-chip');
      btn.type = 'button';
      btn.dataset.value = type.name;
      btn.dataset.code = type.code || '';
      if (type.description) btn.title = type.description;
      btn.setAttribute('aria-pressed', String(selectedInterests.has(type.name)));
      const resolvedIcon = (typeof window !== 'undefined' && window.TOURISM_TYPES_CONFIG?.getType)
        ? (window.TOURISM_TYPES_CONFIG.getType(type)?.icon || type.icon)
        : type.icon;
      if (resolvedIcon) {
        const iconStr = String(resolvedIcon).trim();
        if (iconStr.startsWith('fa-')) {
          const iconWrap = nav('span', null, 'planner-chip-icon');
          iconWrap.append(nav('i', null, iconStr));
          btn.append(iconWrap);
        } else {
          btn.append(nav('span', iconStr, 'planner-chip-icon'));
        }
      }
      btn.append(nav('span', type.name));
      return btn;
    });
    container.replaceChildren(...buttons);
  }

  function swapPrimaryAndExtraStop(extraWrap) {
    const pInput = primaryStop._input;
    const eInput = extraWrap?._input;
    if (!pInput || !eInput) return;
    const tmpVal = pInput.value;
    pInput.value = eInput.value;
    eInput.value = tmpVal;
    const tmpState = primaryStop._scopeState;
    primaryStop._scopeState = extraWrap._scopeState;
    extraWrap._scopeState = tmpState;
    const tmpDays = primaryStop._allocatedDays;
    primaryStop._allocatedDays = extraWrap._allocatedDays;
    extraWrap._allocatedDays = tmpDays;
    renderScopeBox(primaryStop);
    renderScopeBox(extraWrap);
  }

  function addDestination(stopInput = '') {
    const list = $('destination-fields');
    const isObj = stopInput != null && typeof stopInput === 'object';
    const initialName = isObj ? (stopInput.name || '') : String(stopInput || '');
    const initialResolved = resolveAdminUnitClient(initialName);
    const initialCodes = isObj && Array.isArray(stopInput.formerCodes) ? stopInput.formerCodes.map(c => String(c).padStart(2, '0')) : [];
    const initialMode = isObj && stopInput.scopeMode === 'subset' && initialCodes.length
      ? 'subset'
      : (initialResolved?.former?.code ? 'subset' : 'all');
    const resolvedCodes = initialMode === 'subset'
      ? (initialCodes.length ? initialCodes : (initialResolved?.former?.code ? [initialResolved.former.code] : []))
      : [];

    const wrap = nav('div', null, 'planner-destination-wrap');
    const row = nav('div', null, 'planner-destination');
    const field = input('text', initialName);
    field.maxLength = 160;
    field.autocomplete = 'off';
    field.placeholder = 'Nhập tỉnh/thành tiếp theo (34 tỉnh thành)';
    const autoWrap = nav('div', null, 'planner-autocomplete');
    const dropdown = nav('div', null, 'planner-autocomplete-dropdown');
    dropdown.setAttribute('role', 'listbox');
    dropdown.hidden = true;
    autoWrap.append(field, dropdown);

    const labelSpan = nav('span');
    const wrapper = nav('label');
    wrapper.append(labelSpan, autoWrap);
    function change(action) {
      action();
      refreshDestinationLabels();
      rememberForm();
    }
    const up = button('↑', () => change(() => {
      if (wrap.previousElementSibling) list.insertBefore(wrap, wrap.previousElementSibling);
      else swapPrimaryAndExtraStop(wrap);
    }));
    const down = button('↓', () => change(() => {
      if (wrap.nextElementSibling) list.insertBefore(wrap.nextElementSibling, wrap);
    }));
    const remove = button('Xóa', () => change(() => wrap.remove()));
    up.setAttribute('aria-label', 'Đưa điểm đến lên');
    down.setAttribute('aria-label', 'Đưa điểm đến xuống');
    row.append(wrapper, up, down, remove);

    wrap.append(row);
    wrap._labelSpan = labelSpan;
    wrap._input = field;
    wrap._controls = [up, down, remove];
    wrap._scopeBox = null;
    const initialDays = isObj ? Number(stopInput.days ?? stopInput.allocatedDays) : NaN;
    wrap._allocatedDays = Number.isInteger(initialDays) && initialDays >= 1 ? initialDays : null;
    wrap._scopeState = {
      scopeMode: initialMode,
      formerCodes: resolvedCodes,
      unitId: initialResolved?.unit?.destinationId || (isObj ? (stopInput.id || null) : null),
      userTouched: Boolean(isObj && (stopInput.scopeMode || initialCodes.length))
    };

    attachLocationAutocomplete(field, dropdown, {
      onSelect: (item) => {
        if (item?.matchedFormer?.code) {
          wrap._scopeState = {
            scopeMode: 'subset',
            formerCodes: [String(item.matchedFormer.code).padStart(2, '0')],
            unitId: item.destinationId || null,
            userTouched: true
          };
        } else {
          wrap._scopeState.userTouched = false;
        }
        renderScopeBox(wrap);
        rememberForm();
      },
      onInput: () => {
        wrap._scopeState.userTouched = false;
        renderScopeBox(wrap);
        rememberForm();
      },
      onChange: () => {
        renderScopeBox(wrap);
        rememberForm();
      }
    });

    list.append(wrap);
    refreshDestinationLabels();
    return field;
  }

  function readForm(validate = false, manual = false) {
    const extraWraps = [...$('destination-fields').children];
    const destWraps = [primaryStop, ...extraWraps];
    const stopFields = destWraps.map(wrap => wrap._input || wrap.querySelector?.('input')).filter(Boolean);
    const stopNames = stopFields.map(node => {
      const raw = node.value.trim();
      const matched34 = resolveCurrent34Province(raw);
      return matched34 ? matched34.name : raw;
    });
    const stops = destWraps.map((wrap, idx) => {
      const rawName = stopFields[idx]?.value?.trim() || '';
      const name = stopNames[idx] || '';
      const resolved34 = resolveCurrent34Province(rawName || name);
      const resolved = resolveAdminUnitClient(rawName || name);
      const matches = catalogue.filter(place => nameKey(place.name) === nameKey(name));
      const unit = resolved?.unit || null;
      const id = resolved34?.destinationId ?? unit?.destinationId ?? (matches.length === 1 ? matches[0].id : null);
      const state = wrap._scopeState || { scopeMode: 'all', formerCodes: [] };
      const autoFormerCode = resolved34?.matchedFormer?.code ? [String(resolved34.matchedFormer.code).padStart(2, '0')] : [];
      const formerCodes = unit?.merged && state.scopeMode === 'subset' && state.formerCodes?.length
        ? [...state.formerCodes]
        : (unit?.merged && !state.userTouched && autoFormerCode.length ? autoFormerCode : []);
      const scopeMode = formerCodes.length ? 'subset' : 'all';
      const formerNames = unit && formerCodes.length
        ? formerCodes.map(c => unit.former.find(f => f.code === c)?.name).filter(Boolean)
        : [];
      const allocDays = destWraps.length >= 2 && Number.isInteger(Number(wrap._allocatedDays)) && Number(wrap._allocatedDays) >= 1
        ? Number(wrap._allocatedDays)
        : null;
      return {
        name,
        id,
        ...(resolved34?.adminCode || unit?.adminCode ? { adminCode: resolved34?.adminCode || unit?.adminCode } : {}),
        ...(allocDays != null ? { days: allocDays } : {}),
        scopeMode,
        formerCodes,
        formerNames
      };
    });
    const rawStart = $('start-location').value.trim();
    const resolvedStart = resolveCurrent34Province(rawStart);
    const startingLocation = resolvedStart ? resolvedStart.name : rawStart;
    const returnToOrigin = Boolean($('return-to-origin')?.checked);
    const endingLocation = (returnToOrigin && startingLocation) ? startingLocation : (stopNames.filter(Boolean).at(-1) || '');
    const flexible = $('undecided-dates').checked;
    const startDate = flexible ? null : $('start-date').value;
    const endDate = flexible ? null : $('end-date').value;
    const count = flexible ? Number($('trip-duration').value) : M.duration(startDate, endDate);
    const participants = Number($('group-size')?.value ?? preservedExtras.participants ?? 2);
    const rawBudget = $('group-budget')?.value;
    const budget = rawBudget == null || rawBudget === '' ? null : Number(rawBudget);
    const budgetTier = preservedExtras.budgetTier || 'Vừa phải';
    const arrivalWindow = 'morning';
    const departureWindow = 'afternoon';
    const customNotes = $('planner-custom-notes')?.value?.trim() || '';
    const travelStyles = getSelectedTravelStyles();
    const travelStyle = travelStyles.length ? travelStyles.join(', ') : 'Tiêu chuẩn';
    const legTransports = computeCurrentLegTransports(startingLocation, stops, returnToOrigin);
    const intraCityTransportMode = normalizeIntraCityKey($('trip-intracity-transport')?.value || preservedExtras.intraCityTransportMode || 'car');
    const rawTransportMode = legTransports[0]?.mode || $('trip-transport')?.value || intraCityTransportMode || 'car';
    const transportKey = normalizeTransportKey(rawTransportMode);
    const transportLabel = TRANSPORT_LABEL_BY_MODE[transportKey] || 'Ô tô';
    const derivedInterests = deriveInterestsFromStyles(travelStyles);
    const interests = derivedInterests.length ? derivedInterests : [...selectedInterests];
    if (validate) {
      const error = (field, message) => {
        field.closest?.('details')?.setAttribute?.('open', '');
        field.focus?.();
        field.setCustomValidity(message);
        field.reportValidity();
        feedback('planner-form-status', message, true);
        return null;
      };
      if (!rawStart) return error($('start-location'), 'Nhập nơi xuất phát.');
      if (!resolvedStart) return error($('start-location'), 'Nơi xuất phát chỉ cho phép chọn trong 34 tỉnh thành Việt Nam.');
      if (!stopFields[0]?.value.trim()) return error($('primary-destination'), 'Nhập điểm đến.');
      if (!resolveCurrent34Province(stopFields[0]?.value.trim())) {
        return error($('primary-destination'), 'Điểm đến chỉ cho phép chọn trong 34 tỉnh thành Việt Nam.');
      }
      const emptyExtra = stopFields.slice(1).findIndex(fieldNode => !fieldNode.value.trim());
      if (emptyExtra >= 0) return error(stopFields[emptyExtra + 1], 'Nhập điểm đến này hoặc xóa ô trống.');
      const invalidExtra = stopFields.slice(1).findIndex(fieldNode => !resolveCurrent34Province(fieldNode.value.trim()));
      if (invalidExtra >= 0) return error(stopFields[invalidExtra + 1], 'Chỉ cho phép nhập điểm đến thuộc 34 tỉnh thành Việt Nam.');
      if (!flexible && !startDate) return error($('start-date'), 'Chọn ngày đi hoặc chọn Chưa xác định ngày đi.');
      if (!flexible && !endDate) return error($('end-date'), 'Chọn ngày về.');
      if (!Number.isInteger(count) || count < 1 || count > M.maxDays) {
        return error($(flexible ? 'trip-duration' : 'end-date'), 'Chuyến đi cần từ 1 đến ' + M.maxDays + ' ngày. Ngày về phải từ ngày đi trở đi.');
      }
      if (manual && !S.modes.includes($('trip-intracity-transport').value)) {
        $('planner-options').open=true;
        $('trip-intracity-transport-group').querySelector('button')?.focus();
        feedback('planner-form-status','Chọn phương tiện đi lại nội tỉnh trong Tùy chọn chuyến đi.',true);
        return null;
      }
      if (!Number.isInteger(participants) || participants < 1 || participants > 100) {
        return error($('group-size'), 'Nhập số người từ 1 đến 100.');
      }
      if ($('group-budget')?.validity?.badInput || (budget !== null && (!Number.isSafeInteger(budget) || budget < 0 || budget > 1e12))) {
        return error($('group-budget'), 'Nhập ngân sách bằng số nguyên đồng từ 0 đến 1.000 tỷ.');
      }
      if (!manual && stops.length >= 2 && stops.every(s => Number.isInteger(s.days) && s.days >= 1)) {
        const sumAllocated = stops.reduce((sum, s) => sum + s.days, 0);
        if (sumAllocated !== count) {
          const diff = sumAllocated - count;
          const hint = diff > 0
            ? `đang dư ${diff} ngày so với tổng ${count} ngày`
            : `đang thiếu ${Math.abs(diff)} ngày so với tổng ${count} ngày`;
          return error(
            $(flexible ? 'trip-duration' : 'end-date'),
            `Phân bổ số ngày cho từng địa điểm (${sumAllocated} ngày) ${hint}. Hãy bấm "Tự cân bằng lại" hoặc cập nhật ngày về.`
          );
        }
      }
    }
    const first = catalogue.find(place => place.id === stops[0]?.id);
    const fullRoute = stopNames.filter(Boolean).join(' → ');
    const destination = fullRoute.length > 500 ? stopNames[0] + ' và ' + (stops.length - 1) + ' điểm đến' : fullRoute;
    return {
      startingLocation, destination, destinationId: stops[0]?.id ?? null,
      scopeMode: stops[0]?.scopeMode || 'all',
      formerCodes: stops[0]?.formerCodes || [],
      formerNames: stops[0]?.formerNames || [],
      destinations: stops, endingLocation,
      returnToOrigin, arrivalWindow, departureWindow,
      endMode: returnToOrigin ? 'origin' : 'last', endingText: '', startDate, endDate, duration: count,
      formStart: $('start-date').value, formEnd: $('end-date').value, flexCount: $('trip-duration').value, flexible,
      participants, budget, budgetUnit: 'total', budgetTier, totalBudget: budget,
      travelStyles, travelStyle, travelPace: preservedExtras.travelPace || 'Cân bằng',
      transportMode: transportKey,
      transport: transportLabel,
      legTransports,
      intraCityTransportMode,
      interests,
      mustVisit: getMustVisitValues(),
      avoid: preservedExtras.avoid || [],
      notes: customNotes,
      coverImage: first?.imageUrl || first?.image_url || '',
      generatedTitle: M.defaultTitle(destination, count, startingLocation),
      title: M.defaultTitle(destination, count, startingLocation)
    };
  }

  const TRANSPORT_LABEL_BY_MODE = {
    car: 'Ô tô', motorbike: 'Xe máy', plane: 'Máy bay',
    train: 'Tàu hỏa', bus: 'Xe khách', bike: 'Xe đạp', foot: 'Đi bộ'
  };
  const TRANSPORT_ICON_BY_MODE = {
    car: 'fa-solid fa-car-side',
    motorbike: 'fa-solid fa-motorcycle',
    plane: 'fa-solid fa-plane-departure',
    train: 'fa-solid fa-train-subway',
    bus: 'fa-solid fa-bus',
    bike: 'fa-solid fa-bicycle',
    foot: 'fa-solid fa-person-walking'
  };
  function normalizeTransportKey(raw) {
    const key = nameKey(raw || '');
    if (!key) return 'car';
    if (['car', 'motorbike', 'plane', 'train', 'bus', 'bike', 'foot'].includes(key)) return key;
    if (/\b(may bay|plane|flight|hang khong)\b/.test(key)) return 'plane';
    if (/\b(tau hoa|xe lua|train|rail)\b/.test(key)) return 'train';
    if (/\b(di bo|foot|walk)\b/.test(key)) return 'foot';
    if (/\b(xe dap|bicycle|cycling)\b/.test(key)) return 'bike';
    if (/\b(xe may|mo to|motorbike|scooter)\b/.test(key)) return 'motorbike';
    if (/\b(xe khach|xe buyt|bus|coach|limousine)\b/.test(key)) return 'bus';
    return 'car';
  }
  const INTERCITY_LEG_MODES = [
    { key: 'car', label: 'Ô tô', icon: 'fa-solid fa-car-side' },
    { key: 'motorbike', label: 'Xe máy', icon: 'fa-solid fa-motorcycle' },
    { key: 'plane', label: 'Máy bay', icon: 'fa-solid fa-plane-departure' },
    { key: 'train', label: 'Tàu hỏa', icon: 'fa-solid fa-train-subway' },
    { key: 'bus', label: 'Xe khách', icon: 'fa-solid fa-bus' }
  ];
  const legTransportSelections = new Map();

  function legPairKey(fromName, toName) {
    return `${stripProvincePrefix(fromName)}->${stripProvincePrefix(toName)}`;
  }

  function normalizeIntraCityKey(raw) {
    const k = normalizeTransportKey(raw);
    return ['car', 'motorbike', 'bike', 'foot'].includes(k) ? k : 'car';
  }

  function suggestLegModeByDistance(km) {
    if (km != null && km > 450) return 'plane';
    return 'car';
  }

  function setIntraCityTransportOption(modeInput) {
    const modeKey = normalizeIntraCityKey(modeInput);
    if ($('trip-intracity-transport')) $('trip-intracity-transport').value = modeKey;
    const summary=$('manual-transport-summary');
    if (summary) summary.textContent='Nội tỉnh · '+(modeKey==='car'?'Ô tô / Taxi':TRANSPORT_LABEL_BY_MODE[modeKey])+' · Đổi';
    const group = $('trip-intracity-transport-group');
    if (group) {
      for (const btn of [...(group.children || [])]) {
        const btnMode = btn.dataset?.intracity || '';
        btn.setAttribute('aria-pressed', String(btnMode === modeKey));
      }
    }
    return modeKey;
  }

  function computeCurrentLegTransports(startName, stopList, includeReturn = null) {
    const returnChecked = includeReturn != null ? Boolean(includeReturn) : Boolean($('return-to-origin')?.checked);
    const chain = [];
    const pushNode = (rawName) => {
      const clean = String(rawName || '').trim();
      if (!clean) return;
      const resolved = resolveCurrent34Province(clean);
      const display = resolved ? resolved.name : clean;
      const norm = stripProvincePrefix(display);
      if (!norm) return;
      if (chain.length && chain[chain.length - 1].norm === norm) return;
      chain.push({ name: display, norm });
    };
    pushNode(startName);
    for (const s of (stopList || [])) pushNode(typeof s === 'string' ? s : s?.name);
    if (returnChecked && startName && chain.length >= 2) {
      pushNode(startName);
    }

    const legs = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const a = chain[i];
      const b = chain[i + 1];
      const key = legPairKey(a.name, b.name);
      const coordA = findProvinceCoord(a.name);
      const coordB = findProvinceCoord(b.name);
      const km = haversineKmClient(coordA, coordB);
      const chosen = legTransportSelections.get(key) || suggestLegModeByDistance(km);
      const mode = normalizeTransportKey(chosen);
      legs.push({
        key,
        index: i + 1,
        from: a.name,
        to: b.name,
        distanceKm: km,
        mode,
        label: TRANSPORT_LABEL_BY_MODE[mode] || 'Ô tô'
      });
    }
    return legs;
  }

  function renderLegTransports() {
    const container = $('leg-transports-list');
    if (!container) return;
    const rawStart = $('start-location')?.value?.trim() || '';
    const extraWraps = [...($('destination-fields')?.children || [])];
    const destWraps = [primaryStop, ...extraWraps];
    const rawStops = destWraps.map(wrap => {
      const v = (wrap._input || wrap.querySelector?.('input'))?.value?.trim() || '';
      return { name: v };
    }).filter(s => s.name);

    const legs = computeCurrentLegTransports(rawStart, rawStops);
    if ($('trip-transport')) {
      $('trip-transport').value = legs[0]?.mode || normalizeIntraCityKey($('trip-intracity-transport')?.value || 'car');
    }

    if (!legs.length) {
      const hint = nav('p',
        rawStart && rawStops.length
          ? 'Chuyến đi nội tỉnh (cùng nơi xuất phát và điểm đến) — áp dụng phương tiện đi lại nội thành bên dưới.'
          : 'Nhập Nơi xuất phát và các Điểm đến ở mục Hành trình để chọn phương tiện riêng cho từng chặng.',
        'planner-leg-empty-hint'
      );
      container.replaceChildren(hint);
      return;
    }

    const rows = legs.map(leg => {
      const row = nav('div', null, 'planner-leg-transport-row');
      row.dataset.legKey = leg.key;
      row.dataset.legIndex = String(leg.index);

      const head = nav('div', null, 'planner-leg-transport-head');
      const title = nav('div', null, 'planner-leg-route-label');
      title.append(
        nav('span', `Chặng ${leg.index}`, 'planner-leg-index-pill'),
        nav('span', `${leg.from} → ${leg.to}`)
      );
      head.append(title);
      const modesWrap = nav('div', null, 'planner-leg-transport-modes');
      modesWrap.setAttribute('role', 'group');
      modesWrap.setAttribute('aria-label', `Phương tiện Chặng ${leg.index}: ${leg.from} đến ${leg.to}`);
      for (const m of INTERCITY_LEG_MODES) {
        const btn = nav('button', null, 'planner-leg-mode-btn');
        btn.type = 'button';
        btn.dataset.legKey = leg.key;
        btn.dataset.legMode = m.key;
        btn.setAttribute('aria-pressed', String(leg.mode === m.key));
        const ic = nav('i', null, m.icon);
        ic.setAttribute('aria-hidden', 'true');
        btn.append(ic, nav('span', m.label));
        modesWrap.append(btn);
      }

      row.append(head, modesWrap);
      return row;
    });
    container.replaceChildren(...rows);
  }

  function setTransportOption(modeInput) {
    const modeKey = normalizeTransportKey(modeInput);
    if ($('trip-transport')) $('trip-transport').value = modeKey;
    setIntraCityTransportOption(modeKey);
    return modeKey;
  }
  function syncMapTransportSelect(modeInput) {
    const normalized = normalizeTransportKey(modeInput);
    transportMode = normalized;
    if ($('planner-transport-mode')) $('planner-transport-mode').value = normalized;
    return normalized;
  }

  let pendingRouteSuggestion = null;
  function findProvinceCoord(rawName) {
    const q = stripProvincePrefix(rawName);
    if (!q) return null;
    const exactUnit = resolveCurrent34Province(rawName);
    const id = exactUnit?.destinationId;
    const found = (catalogue || []).find(p =>
      (id && Number(p.id) === Number(id)) || stripProvincePrefix(p.name) === q
    );
    const lat = Number(found?.lat ?? found?.latitude);
    const lng = Number(found?.lng ?? found?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
    return { name: exactUnit?.name || found?.name || rawName, lat, lng };
  }
  function haversineKmClient(a, b) {
    if (!a || !b) return null;
    const rad = v => v * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(12742 * Math.asin(Math.sqrt(Math.min(1, h))));
  }
  function updateRouteOptimizeSuggestion() {
    const bar = $('planner-route-optimize-bar');
    const textEl = $('planner-route-optimize-text');
    if (!bar || !textEl) return;
    pendingRouteSuggestion = null;
    const rawStart = $('start-location')?.value?.trim();
    const extraWraps = [...($('destination-fields')?.children || [])];
    const destWraps = [primaryStop, ...extraWraps];
    if (destWraps.length < 2 || destWraps.length > 5) { bar.hidden = true; return; }
    const originNode = rawStart ? findProvinceCoord(rawStart) : null;
    const destItems = destWraps.map(wrap => {
      const val = (wrap._input || wrap.querySelector?.('input'))?.value?.trim() || '';
      const coord = findProvinceCoord(val);
      return coord ? { wrap, coord, value: coord.name, scopeState: wrap._scopeState } : null;
    });
    if (rawStart && !originNode) { bar.hidden = true; return; }
    if (destItems.some(x => !x)) { bar.hidden = true; return; }

    const measure = order => {
      const chain = originNode ? [originNode, ...order.map(x => x.coord)] : order.map(x => x.coord);
      let total = 0;
      for (let i = 0; i < chain.length - 1; i++) {
        const km = haversineKmClient(chain[i], chain[i + 1]);
        if (km == null) return Infinity;
        total += km;
      }
      return total;
    };
    const permute = arr => {
      if (arr.length <= 1) return [arr];
      const out = [];
      for (let i = 0; i < arr.length; i++) {
        for (const rest of permute([...arr.slice(0, i), ...arr.slice(i + 1)])) {
          out.push([arr[i], ...rest]);
        }
      }
      return out;
    };
    const currentKm = measure(destItems);
    let best = destItems;
    let bestKm = currentKm;
    for (const candidate of permute(destItems)) {
      const km = measure(candidate);
      if (km < bestKm) { bestKm = km; best = candidate; }
    }
    const savedKm = currentKm - bestKm;
    const savedPct = currentKm > 0 ? Math.round((savedKm / currentKm) * 100) : 0;
    if (savedKm < 15 || savedPct < 15) { bar.hidden = true; return; }
    const optRoute = [originNode?.name, ...best.map(x => x.coord.name)].filter(Boolean).join(' → ');
    pendingRouteSuggestion = best;
    textEl.textContent = `Gợi ý thứ tự theo vị trí các tỉnh: ${optRoute}. Cần kiểm tra đường đi trước khi quyết định.`;
    bar.hidden = false;
  }

  function getFormRouteProvinces() {
    const rawStart = $('start-location')?.value?.trim() || '';
    const extraWraps = [...($('destination-fields')?.children || [])];
    const destWraps = [primaryStop, ...extraWraps];
    const allInputs = [rawStart, ...destWraps.map(w => (w._input || w.querySelector?.('input'))?.value?.trim() || '')];
    const out = [];
    const seen = new Set();
    for (const val of allInputs) {
      if (!val) continue;
      const resolved = resolveCurrent34Province(val);
      const name = resolved?.name || val;
      const k = stripProvincePrefix(name);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(name);
    }
    return out;
  }

  function updateMustVisitScopeHint() {
    const hintEl = $('must-visit-scope-hint');
    if (!hintEl) return;
    const provs = getFormRouteProvinces();
    hintEl.textContent = provs.length
      ? `Gợi ý địa điểm, ẩm thực, lễ hội & làng nghề từ mục Khám phá của: ${provs.join(' → ')}`
      : 'Chọn điểm xuất phát & điểm đến bên trên để xem gợi ý điểm tham quan, ẩm thực, lễ hội truyền thống và làng nghề tương ứng.';
  }

  const exploreSuggestCache = new Map();
  let exploreFetchSeq = 0;

  async function loadExploreForRow(inputEl, dropdownEl, activeKind = 'all') {
    if (!inputEl || !dropdownEl) return;
    const rowsRoot = $('must-visit-rows');
    if (rowsRoot) {
      for (const other of [...(rowsRoot.querySelectorAll?.('.planner-experience-dropdown') || [])]) {
        if (other !== dropdownEl) other.hidden = true;
      }
    }
    const provs = getFormRouteProvinces();
    if (!provs.length) {
      dropdownEl.replaceChildren(nav('p', 'Hãy chọn điểm xuất phát hoặc điểm đến trước để nhận gợi ý từ mục Khám phá.', 'planner-autocomplete-empty'));
      dropdownEl.hidden = false;
      return;
    }
    const q = inputEl.value.trim();
    const cacheKey = `${provs.join(',')}::${q}::${activeKind}`;
    const seq = ++exploreFetchSeq;
    let res = exploreSuggestCache.get(cacheKey);
    if (!res) {
      if (typeof API?.places?.exploreSuggestions !== 'function') {
        dropdownEl.hidden = true;
        return;
      }
      try {
        res = await API.places.exploreSuggestions(provs, q, activeKind, 40);
        if (seq !== exploreFetchSeq) return;
        if (res?.data) {
          if (exploreSuggestCache.size >= 60) exploreSuggestCache.clear();
          exploreSuggestCache.set(cacheKey, res);
        }
      } catch {
        return;
      }
    }
    const items = res?.data || [];
    const tabsBar = nav('div', null, 'planner-exp-tabs');
    const kinds = [
      ['all', 'Tất cả'],
      ['attraction', 'Tham quan'],
      ['cuisine', 'Ẩm thực'],
      ['festival', 'Lễ hội'],
      ['craft', 'Làng nghề']
    ];
    for (const [kVal, kLabel] of kinds) {
      const tabBtn = nav('button', kLabel, 'planner-exp-tab');
      tabBtn.type = 'button';
      tabBtn.setAttribute('aria-pressed', String(activeKind === kVal));
      tabBtn.addEventListener('mousedown', e => {
        e.preventDefault();
        void loadExploreForRow(inputEl, dropdownEl, kVal);
      });
      tabBtn.addEventListener('click', e => {
        e.preventDefault();
        if (tabBtn.getAttribute('aria-pressed') !== 'true') {
          void loadExploreForRow(inputEl, dropdownEl, kVal);
        }
      });
      tabsBar.append(tabBtn);
    }

    const nodes = [tabsBar];
    if (!items.length) {
      nodes.push(nav('p', `Chưa tìm thấy mục phù hợp trong ${provs.join(', ')}. Bạn vẫn có thể giữ nội dung vừa nhập.`, 'planner-autocomplete-empty'));
    } else {
      for (const item of items) {
        const btn = nav('button', null, 'planner-autocomplete-item');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        const head = nav('div', null, 'planner-exp-item-head');
        head.append(
          nav('span', item.name, 'planner-autocomplete-title'),
          nav('span', item.kindLabel || 'Khám phá', 'planner-exp-badge')
        );
        const subText = [item.subtitle || item.provinceName, item.desc].filter(Boolean).join(' · ');
        btn.append(head);
        if (subText) btn.append(nav('span', subText, 'planner-autocomplete-sub'));
        const chooseItem = e => {
          e.preventDefault();
          inputEl.value = item.name;
          dropdownEl.hidden = true;
          rememberForm();
        };
        btn.addEventListener('mousedown', chooseItem);
        btn.addEventListener('click', chooseItem);
        nodes.push(btn);
      }
    }
    dropdownEl.replaceChildren(...nodes);
    dropdownEl.hidden = false;
  }

  function wireExperienceRow(row) {
    if (!row || row._expReady) return;
    row._expReady = true;
    const inputEl = row.querySelector?.('.planner-experience-input') || row._input;
    const dropdownEl = row.querySelector?.('.planner-experience-dropdown') || row._dropdown;
    if (!inputEl || !dropdownEl) return;
    let timer = null;
    inputEl.addEventListener('focus', () => { void loadExploreForRow(inputEl, dropdownEl, 'all'); });
    inputEl.addEventListener('click', () => { if (dropdownEl.hidden) void loadExploreForRow(inputEl, dropdownEl, 'all'); });
    inputEl.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { void loadExploreForRow(inputEl, dropdownEl, 'all'); }, 150);
    });
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Escape') dropdownEl.hidden = true;
    });
    inputEl.addEventListener('blur', () => {
      setTimeout(() => { dropdownEl.hidden = true; }, 160);
    });
  }

  function addExperienceRow(initialValue = '') {
    const container = $('must-visit-rows');
    if (!container) return null;
    const existingRows = [...(container.children || [])];
    // Reuse first row if it exists and is completely empty when programmatically filling
    const row = nav('div', null, 'planner-experience-row');
    const wrap = nav('div', null, 'planner-input-search-wrap planner-autocomplete');
    const iconSpan = nav('span', null, 'planner-input-icon');
    iconSpan.append(nav('i', null, 'fa-solid fa-magnifying-glass'));
    const field = input('text', initialValue);
    field.className = 'form-input planner-input-with-icon planner-experience-input';
    field.maxLength = 200;
    field.autocomplete = 'off';
    field.placeholder = 'Nhấn để chọn địa điểm, món ngon, lễ hội hoặc làng nghề...';
    const dropdown = nav('div', null, 'planner-autocomplete-dropdown planner-experience-dropdown');
    dropdown.setAttribute('role', 'listbox');
    dropdown.hidden = true;
    wrap.append(iconSpan, field, dropdown);

    const removeBtn = button('Xóa', () => {
      row.remove();
      rememberForm();
    }, 'btn btn-secondary btn-sm');
    row.append(wrap, removeBtn);
    row._input = field;
    row._dropdown = dropdown;
    wireExperienceRow(row);
    container.append(row);
    return field;
  }

  function getMustVisitValues() {
    const container = $('must-visit-rows');
    const out = [];
    const seen = new Set();
    if (container && container.children?.length) {
      for (const row of [...container.children]) {
        const inp = row._input || row.querySelector?.('input');
        const val = inp?.value?.trim() || '';
        if (val && !seen.has(nameKey(val))) {
          seen.add(nameKey(val));
          out.push(val);
        }
      }
    } else {
      const fallback = $('must-visit-input')?.value?.trim() || '';
      if (fallback) {
        for (const piece of fallback.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean)) {
          if (!seen.has(nameKey(piece))) {
            seen.add(nameKey(piece));
            out.push(piece);
          }
        }
      }
    }
    return out;
  }

  function setMustVisitRows(values) {
    const items = Array.isArray(values)
      ? values.map(s => String(s || '').trim()).filter(Boolean)
      : String(values || '').split(/[;\n]+/).map(s => s.trim()).filter(Boolean);
    const container = $('must-visit-rows');
    const primary = $('must-visit-input');
    if (!container) {
      if (primary) primary.value = items.join('; ');
      return;
    }
    const firstRow = container.children?.[0];
    while (container.children.length > 1) {
      container.children[container.children.length - 1].remove();
    }
    if (firstRow) wireExperienceRow(firstRow);
    if (primary) primary.value = items[0] || '';
    items.slice(1).forEach(val => addExperienceRow(val));
  }

  let dayAllocationsManual = false;

  function autoDistributeDays(destCount, totalDays) {
    const n = Math.max(1, Number(destCount) || 1);
    const total = Math.max(1, Number(totalDays) || n);
    if (total <= n) return Array.from({ length: n }, () => 1);
    const base = Math.floor(total / n);
    const extra = total % n;
    return Array.from({ length: n }, (_, idx) => base + (idx < extra ? 1 : 0));
  }

  function setSpendTierUI(tierInput) {
    const mapToCode = { 'Tiết kiệm': 'budget', 'Vừa phải': 'moderate', 'Cao cấp': 'luxury', budget: 'budget', moderate: 'moderate', luxury: 'luxury' };
    const code = mapToCode[String(tierInput || '').trim()] || 'moderate';
    if ($('planner-spend-tier')) $('planner-spend-tier').value = code;
    const grp = $('planner-spend-tier-group');
    if (grp) {
      for (const btn of [...(grp.children || [])]) {
        btn.setAttribute('aria-pressed', String(btn.dataset?.tier === code));
      }
    }
    return code;
  }

  function renderDayAllocations() {
    const section = $('day-allocation-section');
    const listEl = $('day-allocation-list');
    const statusEl = $('day-allocation-status');
    const alertEl = $('day-allocation-alert');
    const alertTextEl = $('day-allocation-alert-text');
    const syncEndBtn = $('day-allocation-sync-end-btn');
    if (!section || !listEl) return;

    const extraWraps = [...($('destination-fields')?.children || [])];
    const destWraps = [primaryStop, ...extraWraps];
    if (destWraps.length < 2) {
      section.hidden = true;
      dayAllocationsManual = false;
      primaryStop._allocatedDays = null;
      return;
    }

    section.hidden = false;
    const flexible = Boolean($('undecided-dates')?.checked);
    const startVal = $('start-date')?.value || '';
    const endVal = $('end-date')?.value || '';
    const totalDays = flexible
      ? Math.max(1, Number($('trip-duration')?.value) || 3)
      : Math.max(1, M.duration(startVal, endVal) || 3);

    const hasMissing = destWraps.some(w => !Number.isInteger(Number(w._allocatedDays)) || Number(w._allocatedDays) < 1);
    if (!dayAllocationsManual || hasMissing) {
      const balanced = autoDistributeDays(destWraps.length, totalDays);
      destWraps.forEach((w, idx) => {
        if (!dayAllocationsManual || !Number.isInteger(Number(w._allocatedDays)) || Number(w._allocatedDays) < 1) {
          w._allocatedDays = balanced[idx];
        }
      });
    }

    const rows = destWraps.map((wrap, idx) => {
      const rawName = (wrap._input || wrap.querySelector?.('input'))?.value?.trim() || '';
      const resolved = resolveCurrent34Province(rawName);
      const displayName = resolved?.name || rawName || `Điểm đến ${idx + 1}`;
      const curVal = Math.max(1, Number(wrap._allocatedDays) || 1);

      const row = nav('div', null, 'planner-day-alloc-row');
      row.dataset.stopIndex = String(idx);
      const nameSpan = nav('span', `${idx + 1}. ${displayName}`, 'planner-day-alloc-name');

      const stepper = nav('div', null, 'planner-day-stepper');
      const minusBtn = nav('button', '−', 'planner-day-stepper-btn');
      minusBtn.type = 'button';
      minusBtn.setAttribute('aria-label', `Giảm số ngày tại ${displayName}`);
      const numInput = input('number', String(curVal));
      numInput.className = 'form-input planner-day-stepper-input';
      numInput.min = '1';
      numInput.max = '365';
      numInput.setAttribute('aria-label', `Số ngày tại ${displayName}`);
      const plusBtn = nav('button', '+', 'planner-day-stepper-btn');
      plusBtn.type = 'button';
      plusBtn.setAttribute('aria-label', `Tăng số ngày tại ${displayName}`);
      const unitSpan = nav('span', 'ngày', 'planner-muted');

      const applyDelta = (nextVal) => {
        const clamped = Math.max(1, Math.min(365, Math.round(Number(nextVal) || 1)));
        wrap._allocatedDays = clamped;
        dayAllocationsManual = true;
        const newSum = destWraps.reduce((s, w) => s + Math.max(1, Number(w._allocatedDays) || 1), 0);
        if ($('undecided-dates')?.checked && $('trip-duration')) {
          $('trip-duration').value = String(Math.min(14, newSum));
        }
        rememberForm();
      };

      minusBtn.addEventListener('click', () => applyDelta(curVal - 1));
      plusBtn.addEventListener('click', () => applyDelta(curVal + 1));
      numInput.addEventListener('change', () => applyDelta(numInput.value));

      stepper.append(minusBtn, numInput, plusBtn, unitSpan);
      row.append(nameSpan, stepper);
      return row;
    });
    listEl.replaceChildren(...rows);

    const sumAllocated = destWraps.reduce((s, w) => s + Math.max(1, Number(w._allocatedDays) || 1), 0);
    const mismatch = sumAllocated !== totalDays;
    if (statusEl) {
      statusEl.textContent = `Đã phân bổ ${sumAllocated} / Tổng ${totalDays} ngày`;
      statusEl.classList.toggle('is-mismatch', mismatch);
    }
    if (alertEl && alertTextEl) {
      if (mismatch) {
        const diff = sumAllocated - totalDays;
        alertTextEl.textContent = diff > 0
          ? `Tổng phân bổ đang dư ${diff} ngày so với tổng ${totalDays} ngày của chuyến đi.`
          : `Tổng phân bổ đang thiếu ${Math.abs(diff)} ngày so với tổng ${totalDays} ngày của chuyến đi.`;
        if (syncEndBtn) {
          syncEndBtn.hidden = flexible || !startVal || sumAllocated > M.maxDays;
        }
        alertEl.hidden = false;
      } else {
        alertEl.hidden = true;
      }
    }
  }

  function updateFeasibilityWarning() {
    const warnEl = $('planner-feasibility-warning');
    if (!warnEl) return;
    const rawStart = $('start-location')?.value?.trim() || '';
    const extraWraps = [...($('destination-fields')?.children || [])];
    const destWraps = [primaryStop, ...extraWraps];
    const stopNames = destWraps.map(w => (w._input || w.querySelector?.('input'))?.value?.trim() || '').filter(Boolean);
    const flexible = Boolean($('undecided-dates')?.checked);
    const count = flexible ? Number($('trip-duration')?.value) : M.duration($('start-date')?.value, $('end-date')?.value);

    const msgs = [];
    if (Number.isInteger(count) && count > 14) {
      msgs.push(`Chuyến đi dài ${count} ngày: AI gợi ý hỗ trợ tối đa 14 ngày (bạn vẫn có thể dùng "Tự tạo lịch trình" cho chuyến dài hơn).`);
    }
    if (stopNames.length >= 2 && Number.isInteger(count) && count >= 1) {
      const legs = computeCurrentLegTransports(rawStart, stopNames.map(name => ({ name })), Boolean($('return-to-origin')?.checked));
      const totalKm = legs.reduce((s, l) => s + (Number(l.distanceKm) || 0), 0);
      if (totalKm >= 420 && totalKm / count >= 160) {
        msgs.push(`Các tỉnh cách xa nhau. Với ${count} ngày, hãy kiểm tra thời gian di chuyển liên tỉnh trước khi chốt lịch.`);
      }
    }
    if (msgs.length) {
      warnEl.textContent = msgs.join(' ');
      warnEl.hidden = false;
    } else {
      warnEl.textContent = '';
      warnEl.hidden = true;
    }
  }

  function formDisplay() {
    if (window.journeyCover && $('planner-scene')) {
      const destination = $('primary-destination').value.trim();
      const cover = window.journeyCover(destination)
        || catalogue.find(d => d.name === destination && d.imageUrl?.startsWith('/images/'))?.imageUrl;
      $('planner-scene').style.backgroundImage = cover ? 'url(' + JSON.stringify(cover) + ')' : '';
    }
    if ($('planner-prefill')) $('planner-prefill').hidden = !$('planner-custom-notes')?.value.trim();
    const flexible = $('undecided-dates').checked;
    $('date-fields').hidden = flexible;
    $('duration-field').hidden = !flexible;
    renderDayAllocations();
    const { duration: count } = readForm();
    $('duration-summary').textContent = count >= 1 && count <= M.maxDays ? durationLabel({ duration: count }) : '';
    renderLegTransports();
    updateRouteOptimizeSuggestion();
    updateMustVisitScopeHint();
    updateFeasibilityWarning();
  }

  function rememberForm() {
    formDisplay();
    write(sessionStorage, formKey, { form: readForm(), retryGeneration });
  }

  function fillForm(saved = {}) {
    const savedLegs = Array.isArray(saved.legTransports)
      ? saved.legTransports
      : (Array.isArray(saved.settings?.legTransports) ? saved.settings.legTransports : []);
    legTransportSelections.clear();
    for (const leg of savedLegs) {
      if (leg?.from && leg?.to && (leg.mode || leg.transportMode)) {
        legTransportSelections.set(legPairKey(leg.from, leg.to), normalizeTransportKey(leg.mode || leg.transportMode));
      }
    }
    const savedIntra = saved.intraCityTransportMode || saved.settings?.intraCityTransportMode || saved.transportMode || saved.settings?.transportMode || 'car';
    preservedExtras = {
      participants: Number(saved.participants || saved.travelers) || 2,
      budgetTier: saved.budgetTier || saved.settings?.budgetTier || 'Vừa phải',
      travelPace: saved.travelPace || 'Cân bằng',
      transportMode: saved.transportMode || saved.settings?.transportMode || '',
      intraCityTransportMode: normalizeIntraCityKey(savedIntra),
      transport: saved.transport || saved.settings?.transport || '',
      avoid: [].concat(saved.avoid || []).filter(Boolean),
      notes: saved.notes || ''
    };
    const resolvedIntra = setIntraCityTransportOption(preservedExtras.intraCityTransportMode);
    if ($('trip-transport')) $('trip-transport').value = normalizeTransportKey(preservedExtras.transportMode || resolvedIntra);
    syncMapTransportSelect(resolvedIntra);
    const inputs = {
      'start-location': saved.startingLocation,
      'start-date': saved.formStart ?? saved.startDate,
      'end-date': saved.formEnd ?? saved.endDate,
      'trip-duration': saved.flexCount || saved.duration || 3,
      'group-size': preservedExtras.participants,
      'group-budget': saved.totalBudget ?? saved.budget ?? '',
      'planner-custom-notes': preservedExtras.notes
    };
    for (const [key, value] of Object.entries(inputs)) {
      if ($(key)) $(key).value = value ?? '';
    }
    if ($('return-to-origin')) {
      $('return-to-origin').checked = Boolean(saved.returnToOrigin ?? saved.settings?.returnToOrigin);
    }
    setMustVisitRows(saved.mustVisit || []);

    const initialStyles = Array.isArray(saved.travelStyles) && saved.travelStyles.length
      ? saved.travelStyles
      : (Array.isArray(saved.settings?.travelStyles) && saved.settings.travelStyles.length
        ? saved.settings.travelStyles
        : (saved.travelStyle !== undefined ? saved.travelStyle : ['Khám phá & Danh thắng']));
    setTravelStyles(initialStyles);

    $('undecided-dates').checked = saved.flexible ?? (!!saved.duration && !saved.startDate);
    const savedStops = Array.isArray(saved.destinations) && saved.destinations.length
      ? saved.destinations.map(stop => typeof stop === 'string' ? { name: stop } : stop)
      : (saved.destination ? [{
        name: saved.destination || '',
        id: saved.destinationId || null,
        scopeMode: saved.scopeMode || saved.settings?.scopeMode || 'all',
        formerCodes: saved.formerCodes || saved.settings?.formerCodes || []
      }] : []);

    const firstStop = savedStops[0] || { name: '' };
    if ($('primary-destination')) $('primary-destination').value = firstStop.name || '';
    const firstDays = Number(firstStop.days ?? firstStop.allocatedDays);
    primaryStop._allocatedDays = Number.isInteger(firstDays) && firstDays >= 1 ? firstDays : null;
    dayAllocationsManual = savedStops.length >= 2 && savedStops.some(s => Number.isInteger(Number(s?.days ?? s?.allocatedDays)) && Number(s?.days ?? s?.allocatedDays) >= 1);
    const firstResolved = resolveAdminUnitClient(firstStop.name || '');
    const firstCodes = Array.isArray(firstStop.formerCodes) ? firstStop.formerCodes.map(c => String(c).padStart(2, '0')) : [];
    const firstMode = firstStop.scopeMode === 'subset' && firstCodes.length
      ? 'subset'
      : (firstResolved?.former?.code ? 'subset' : 'all');
    primaryStop._scopeState = {
      scopeMode: firstMode,
      formerCodes: firstMode === 'subset' ? (firstCodes.length ? firstCodes : [firstResolved.former.code]) : [],
      unitId: firstResolved?.unit?.destinationId || firstStop.id || null,
      userTouched: Boolean(firstStop.scopeMode || firstCodes.length)
    };
    renderScopeBox(primaryStop);

    $('destination-fields').replaceChildren();
    savedStops.slice(1).forEach(addDestination);

    selectedInterests = new Set(Array.isArray(saved.interests) ? saved.interests.filter(Boolean) : []);
    syncInterestsUI();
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
      row.append(link, button('Xóa', async () => {
        if (await window.appConfirm('Xóa bản nháp này trên thiết bị?', { title: 'Xóa bản nháp', confirmText: 'Xóa', danger: true })) {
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
    saveVirtualDraft();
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

  function canEdit() {
    if (!current || mode !== 'edit' || current.isOwner === false) return false;
    const effectiveStatus = activeTripId ? (savedStatus ?? current.status) : current.status;
    return effectiveStatus !== 'completed';
  }
  function shown() { return mode === 'proposal' ? proposal : current; }

  function update(next, options = {}) {
    if (!options.skipUndo && current) pushUndo(current);
    if (current?.manualSchedule) {
      next = {...next,manualSchedule:true,days:S.reconcile(next.days,next.intraCityTransportMode)};
    }
    current = next;
    dirty = !!activeTripId;
    const kept = keepWork();
    render();
    if (!kept) status('Trình duyệt chưa lưu được bản nháp trên thiết bị. Hãy lưu trước khi đóng trang.');
  }

  function openForm() {
    activeGenerationToken++;
    generationController?.abort();
    inlineEditorState = null;
    if (current) fillForm(current);
    if (current?.manualSchedule) rememberForm();
    $('manual-create-btn').hidden = !!current && !current.manualSchedule;
    mode = 'create';
    proposal = null;
    $('planner-workspace').hidden = true;
    $('planner-create').hidden = false;
    $('planner-return').hidden = !current;
    if ($('planner-ai-loading')) $('planner-ai-loading').hidden = true;
    if ($('planner-ai-error-actions')) $('planner-ai-error-actions').hidden = true;
    feedback('planner-form-status', '');
    localDrafts();
  }

  function workspace(nextMode, day = activeDay) {
    // Repair local drafts created before inline proposals shared the manual schema.
    if (nextMode!=='proposal' && current?.manualSchedule && current.days.some(d=>d.activities.some(a=>!a.manualActivity))) {
      current={...current,days:M.manualDays(current.days,current,name=>resolveCurrent34Province(name)?.name)};
    }
    mode = nextMode;
    activeDay = day;
    selected = null;
    $('planner-create').hidden = true;
    $('planner-workspace').hidden = false;
    setMobile('timeline');
    render();
    saveVirtualDraft();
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

  function isAiItinerary(plan) {
    if (!plan) return false;
    if (mode === 'proposal') return true;
    return Boolean(
      plan.isAiGenerated === true ||
      plan.settings?.isAiGenerated === true ||
      (plan.summary && Array.isArray(plan.assumptions) && plan.assumptions.length > 0) ||
      (plan.settings?.summary && Array.isArray(plan.settings?.assumptions) && plan.settings.assumptions.length > 0)
    );
  }

  function focusActivityOnMap(activity, day) {
    if (!activity) return false;
    if (activity.isIntercityTransit) return false;
    const coord = M.coordinates(activity);
    selected = String(activity.id);
    if (!coord) {
      unlocatedNoticeId = String(activity.id);
      render();
      highlight();
      return false;
    }
    unlocatedNoticeId = null;
    highlight();
    if (typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 840px)').matches) {
      setMobile('map');
    }
    const focused = map?.focusStop ? map.focusStop(selected) : map?.select?.(selected);
    if (!focused && map && day) {
      const plan = shown();
      if (plan) {
        const activeLegTransports = plan.legTransports || plan.settings?.legTransports || [];
        map.update(plan.days, String(day.id), transportMode, { legTransports: activeLegTransports, manual:plan.manualSchedule ? manualEditor : null });
        if (map.focusStop) map.focusStop(selected);
        else map.select?.(selected);
      }
    }
    return true;
  }

  function render() {
    const plan = shown();
    if (!plan) return;
    if (activeDay !== 'overview' && activeDay !== 'all' && !plan.days.some(day => String(day.id) === activeDay)) activeDay = 'all';
    const editing = canEdit();
    const aiPlan = isAiItinerary(plan);
    const hero = $('planner-hero');
    const cover = imageUrl(plan.coverImage);
    hero.style.setProperty('--planner-cover', cover ? 'url(' + JSON.stringify(cover) + ')' : 'none');
    const tripStatus = activeTripId ? (savedStatus ?? plan.status) : 'planning';
    if ($('manual-back')) $('manual-back').hidden = !plan.manualSchedule;
    for (const option of $('planner-transport-mode')?.options || []) {
      option.hidden = option.disabled = !!plan.manualSchedule && !S.modes.includes(option.value);
    }
    if ($('planner-transport-mode')) $('planner-transport-mode').disabled=!!plan.manualSchedule && !editing;
    $('planner-trip-state').textContent = mode === 'proposal' ? 'Đề xuất AI' : statusLabels[tripStatus] || statusLabels.planning;
    $('planner-title').textContent = plan.title || plan.destination;
    $('planner-route').textContent = routeLabel(plan);
    $('planner-meta').textContent = [
      durationLabel(plan),
      plan.manualSchedule && ('Nội tỉnh · '+(plan.intraCityTransportMode==='car'?'Ô tô / Taxi':TRANSPORT_LABEL_BY_MODE[plan.intraCityTransportMode])),
      plan.participants ? plan.participants + ' người' : '',
      plan.totalBudget ? 'Ngân sách ' + money(plan.totalBudget) : '',
      plan.startDate ? [...new Set([plan.startDate, plan.endDate])].map(date).join(' – ') : 'Chưa xác định ngày đi'
    ].filter(Boolean).join(' · ');
    if (lastSyncedPlanRef !== plan) {
      lastSyncedPlanRef = plan;
      const preferred = plan.intraCityTransportMode || plan.settings?.intraCityTransportMode || plan.transportMode || plan.settings?.transportMode || $('trip-intracity-transport')?.value || transportMode;
      if (preferred) syncMapTransportSelect(normalizeIntraCityKey(preferred));
    }
    const summary = $('planner-proposal-summary');
    if (summary) {
      const summaryText = aiPlan ? (plan.summary || '') : [plan.summary, 'Chi phí dự kiến · ' + costLabel(plan.days)].filter(Boolean).join(' · ');
      summary.hidden = mode !== 'proposal' || activeDay === 'overview' || !summaryText;
      summary.textContent = summaryText;
    }
    const isCompleted = tripStatus === 'completed';
    const isPlanning = !tripStatus || tripStatus === 'planning';
    const isUpcoming = tripStatus === 'upcoming' || tripStatus === 'ongoing';
    $('planner-save').hidden = !editing;
    if ($('planner-undo')) {
      $('planner-undo').hidden = (!editing && mode !== 'proposal') || undoStack.length === 0;
      $('planner-undo').disabled = saving;
    }
    if ($('planner-discard-unsaved')) {
      $('planner-discard-unsaved').hidden = !editing || !dirty || !lastSavedSnapshot || !activeTripId;
      $('planner-discard-unsaved').disabled = saving;
    }
    if ($('planner-start-trip')) {
      $('planner-start-trip').hidden = !editing || !isPlanning;
      $('planner-start-trip').disabled = saving;
    }
    $('planner-complete').hidden = mode === 'proposal' || plan.isOwner === false || isCompleted || !isUpcoming;
    if ($('planner-share-community')) {
      $('planner-share-community').hidden = mode === 'proposal' || plan.isOwner === false || !activeTripId || !isCompleted;
      $('planner-share-community').disabled = saving;
    }
    $('planner-save').disabled = saving;
    $('planner-save').textContent = activeTripId || userId ? 'Lưu' : 'Đăng nhập để lưu';
    $('planner-complete').disabled = saving;
    $('planner-apply').hidden = mode !== 'proposal';
    $('planner-back').hidden = mode !== 'proposal';
    $('planner-preview-toggle').hidden = mode === 'proposal' || plan.isOwner === false || isCompleted;
    $('planner-preview-toggle').textContent = mode === 'preview' ? 'Tiếp tục chỉnh sửa' : 'Xem trước';
    $('planner-save-status').hidden = mode === 'proposal' || plan.isOwner === false;
    $('planner-overview').hidden = activeDay !== 'overview';
    $('planner-days').hidden = activeDay === 'overview';
    if (activeDay === 'overview') renderOverview(plan, editing);
    else renderDays(plan, editing);
    renderInlineChat(plan, editing);
    renderTabs(plan);
    if (!map && window.TravelPlannerMap) {
      map = window.TravelPlannerMap.create({
        container: $('planner-map-canvas'), routes: $('planner-map-routes'),
        onAccessChange: (dayId, stopId, direction, choice) => editAccess(dayId,stopId,activity => {
          activity.accessChoice = {...activity.accessChoice};
          if (choice) activity.accessChoice[direction] = choice;
          else delete activity.accessChoice[direction];
        }),
        onMatchPlace: (dayId,stopId) => editAccess(dayId,stopId,activity => {
          const match = window.TravelAccess?.suggest(activity);
          if (match) activity.placeId = activity.place_id = match.placeId;
        }),
        onSelect: (activityId, dayId) => {
          if (activeDay === 'overview') {
            activeDay = String(dayId);
            render();
          }
          selected = String(activityId);
          setMobile('timeline');
          highlight(true);
        },
        onRoutesUpdated: (legMap, nextMode) => {
          routeLegsByKey = legMap instanceof Map ? legMap : new Map();
          if (nextMode) transportMode = nextMode;
          refreshLegBanners();
        }
      });
    }
    const filtered = activeDay === 'overview' ? 'all' : activeDay;
    $('planner-map-filter').textContent = filtered === 'all' ? 'Tất cả ngày' :
      'Ngày ' + plan.days.find(day => String(day.id) === filtered)?.day;
    const activeLegTransports = plan.legTransports || plan.settings?.legTransports || [];
    map?.update(plan.days, filtered, transportMode, { legTransports: activeLegTransports, manual:plan.manualSchedule ? manualEditor : null });
    if (!map) $('planner-map-routes').textContent = 'Bản đồ hiện chưa tải được.';
    highlight();
    if (mode !== 'proposal') status();
    renderPlannerWeather(plan);
    document.dispatchEvent(new Event('travel-planner:layout'));
  }

  function renderPlannerWeather(plan) {
    const slot = $('planner-weather-card');
    if (!slot || !window.TravelWeatherWidget?.renderCompactCard) return;

    // Multi-destination day-aware weather: when viewing a specific day tab (e.g. Ngày 3 in Huế),
    // automatically load weather for THAT day's destination instead of staying stuck on destinations[0]!
    const selectedDayObj = (activeDay && activeDay !== 'all' && activeDay !== 'overview')
      ? (plan?.days || []).find(d => String(d.id) === String(activeDay))
      : null;
    const dayDestList = Array.isArray(selectedDayObj?.destinations) ? selectedDayObj.destinations.filter(Boolean) : [];
    const dayProvinceRaw = dayDestList.length ? dayDestList[dayDestList.length - 1] : '';

    let matchedStop = plan?.destinations?.[0] || null;
    if (dayProvinceRaw) {
      const targetKey = stripProvincePrefix(dayProvinceRaw);
      const stopHit = (plan?.destinations || []).find(s => stripProvincePrefix(s?.name || '') === targetKey);
      if (stopHit) {
        matchedStop = stopHit;
      } else {
        const resolved34 = resolveCurrent34Province(dayProvinceRaw);
        const catHit = (catalogue || []).find(p =>
          (resolved34?.destinationId && Number(p.id) === Number(resolved34.destinationId)) ||
          stripProvincePrefix(p.name) === targetKey
        );
        matchedStop = {
          name: resolved34?.name || catHit?.name || dayProvinceRaw,
          id: resolved34?.destinationId || catHit?.id || null
        };
      }
    }

    const destName = matchedStop?.name || dayProvinceRaw || plan?.destination;
    if (!destName) {
      slot.hidden = true;
      return;
    }
    const placeId = matchedStop?.id
      ? `dest:${matchedStop.id}`
      : (!dayProvinceRaw && plan?.placeId ? plan.placeId : '');
    const key = `${placeId}|${destName}|${plan.startDate || ''}|${plan.duration || 1}`;
    if (key === lastWeatherKey && !slot.hidden) return;
    lastWeatherKey = key;
    const params = new URLSearchParams();
    if (placeId) params.set('placeId', placeId);
    else params.set('q', destName);
    if (plan.startDate) params.set('startDate', plan.startDate);
    params.set('days', String(Math.min(10, Math.max(1, Number(plan.duration) || 3))));
    slot.hidden = false;
    window.TravelWeatherWidget.loadAndRenderCompact(slot, params);
  }

  let optimizationVersion = 0;
  async function optimizeDayNearestRoute(day) {
    const plan = shown();
    if (!plan || !day || !map?.compareDay) return;
    const version = ++optimizationVersion;
    const result = M.optimizeDayActivities(day.activities || []);
    if (!result.changed) {
      status('Chưa tìm thấy phương án sắp xếp phù hợp hơn.');
      return;
    }
    status('Đang kiểm tra đường đi và thời gian giữa các điểm…');
    const candidate = { ...day, activities: result.activities };
    const comparison = await map.compareDay(candidate, (from, to, seconds, breaks) => {
      const free = M.availableTravelMinutes(from, to, breaks);
      return free == null ? breaks.length === 0 : free * 60 >= seconds;
    });
    if (version !== optimizationVersion || plan !== shown() || !['all', String(day.id)].includes(activeDay)) return;
    if (!comparison || comparison.savedMeters <= 50) {
      status(comparison ? 'Tuyến mới chưa ngắn hơn đáng kể. Giữ nguyên lịch.' :
        'Chưa đủ dữ liệu tuyến hoặc không đủ thời gian di chuyển. Giữ nguyên lịch.');
      return;
    }
    const nextDays = plan.days.map(d => d === day ? candidate : d);
    const savedKm = (comparison.savedMeters / 1000).toFixed(1).replace('.', ',');
    if (mode === 'proposal') {
      pushUndo(plan);
      proposal = M.normalize({ ...plan, days: nextDays });
      render();
      saveVirtualDraft();
    } else {
      update({ ...current, days: nextDays });
    }
    status(`Đã sắp xếp Ngày ${day.day}. Các chặng có chỉ đường ngắn hơn khoảng ${savedKm} km.`);
  }

  function renderTabs(plan) {
    const choices = [['overview', 'Tổng quan'], ['all', 'Tất cả'], ...plan.days.map(day => [String(day.id), 'Ngày ' + day.day])];
    const bar = $('planner-day-tabs');
    const focus = document.activeElement?.dataset?.plannerDay;
    bar.replaceChildren(...choices.map(([key, text]) => {
      const control = button(text, () => { activeDay = key; selected = null; render(); saveVirtualDraft(); }, 'planner-day-tab');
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

  function renderLegBanner(plan, day, fromActivity, toActivity, toIndex, editing, fromStopNum = null, toStopNum = null) {
    const key = `${fromActivity.id}->${toActivity.id}`;
    const routeInfo = { mode: transportMode, ...routeLegsByKey.get(key) };
    if (routeInfo.skipped) routeInfo.breaks = day.activities.slice(day.activities.indexOf(fromActivity) + 1, toIndex);
    const evaluation = M.evaluateLeg(fromActivity, toActivity, routeInfo);
    const li = nav('li', null, 'planner-leg-banner');
    li.dataset.legKey = key;
    li.dataset.warning = String(Boolean(evaluation.hasWarning));

    const fromLabel = fromStopNum != null ? fromStopNum : toIndex;
    const toLabel = toStopNum != null ? toStopNum : (toIndex + 1);
    li.append(nav('span', `Chặng ${fromLabel} → ${toLabel} · ${evaluation.summary}`, 'planner-leg-summary'));
    if (routeInfo.note) li.append(nav('small', routeInfo.note, 'planner-muted'));
    for (const msg of evaluation.warnings) {
      li.append(iconP(
        evaluation.hasWarning ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-info',
        msg,
        evaluation.hasWarning ? 'planner-leg-warning-msg' : 'planner-muted'
      ));
    }

    if (editing && (evaluation.hasWarning || evaluation.missingCoordinates)) {
      const actions = nav('div', null, 'planner-leg-actions');
      if (evaluation.isTimeOverlap || evaluation.isTimeOrderConflict || evaluation.isTravelTimeTight) {
        actions.append(button('Sửa giờ', () => {
          if (openActivity(day.id, toActivity)) $('activity-start')?.focus();
        }, 'btn btn-secondary btn-sm'));
      }
      if (evaluation.isFar || evaluation.isTimeOrderConflict) {
        actions.append(button('Đổi thứ tự', () => moveItem(day, toActivity, day.id, toIndex - 1), 'btn btn-secondary btn-sm'));
      }
      if (evaluation.isFar && plan.days.length > 1) {
        const dayPos = plan.days.findIndex(d => d.id === day.id);
        const nextDay = plan.days[dayPos + 1] || plan.days[dayPos - 1];
        if (nextDay) {
          actions.append(button(`Chuyển sang Ngày ${nextDay.day}`, () => moveItem(day, toActivity, nextDay.id, 0), 'btn btn-secondary btn-sm'));
        }
      }
      if (evaluation.missingCoordinates) {
        const missingTarget = !M.coordinates(fromActivity) ? fromActivity : toActivity;
        actions.append(button('Bổ sung vị trí', () => openActivity(day.id, missingTarget), 'btn btn-ghost btn-sm'));
      }
      if (actions.children.length) li.append(actions);
    }
    return li;
  }

  function refreshLegBanners() {
    const plan = shown();
    if (!plan || activeDay === 'overview') return;
    renderDays(plan, canEdit());
    highlight();
  }

  function renderDays(plan, editing) {
    const days = activeDay === 'all' ? plan.days : plan.days.filter(day => String(day.id) === activeDay);
    $('planner-days').replaceChildren(...days.map(day => {
      const section = nav('section', null, 'planner-panel planner-day');
      const header = nav('header', null, 'planner-day-head');
      const details = nav('div');
      details.append(nav('h2', ['Ngày ' + day.day, date(day.date)].filter(Boolean).join(' · ')));
      const nonFoodActivities = (day.activities || []).filter(item =>
        !(typeof M.isFoodActivity === 'function'
          ? M.isFoodActivity(item)
          : ['food', 'an_uong', 'dining', 'restaurant', 'meal'].includes(String(item.type || '').toLowerCase()))
      );
      const places = [...new Set((plan.manualSchedule ? day.activities : nonFoodActivities)
        .map(item => item.destination_name || item.area || (!plan.manualSchedule && item.place)).filter(Boolean))];
      const planned = (Array.isArray(day.destinations) && day.destinations.join(' · ')) || day.destination || day.title;
      const destinations = places.join(' · ') || planned || (plan.destinations.length === 1 && plan.destinations[0].name);
      details.append(nav('p', destinations || 'Chưa chọn điểm đến trong ngày', 'planner-muted'));
      if (!isAiItinerary(plan)) {
        details.append(nav('p', 'Dự kiến ' + costLabel([day]), 'planner-muted'));
      }
      header.append(details);
      const dayActions = nav('div', null, 'planner-day-head-actions');
      const locatedMapStopsCount = (day.activities || []).filter(a =>
        M.coordinates(a) && (typeof M.isMapStop === 'function' ? M.isMapStop(a) : true) &&
        !['transport', 'di_chuyen', 'stay', 'accommodation', 'luu_tru', 'rest', 'nghi_ngoi'].includes(String(a.type || '').toLowerCase())
      ).length;
      if (!plan.manualSchedule && (editing || mode === 'proposal') && locatedMapStopsCount >= 2) {
        const optBtn = button('Tối ưu lộ trình gần nhất', () => optimizeDayNearestRoute(day), 'btn btn-secondary btn-sm planner-optimize-day-btn');
        optBtn.title = 'Kiểm tra tuyến ngắn hơn giữa các điểm có chỉ đường, giữ nguyên giờ và bữa ăn';
        dayActions.append(optBtn);
      }
      if (editing) dayActions.append(button('+ Thêm hoạt động', () => openActivity(day.id), 'btn btn-primary btn-sm'));
      if (dayActions.children.length) header.append(dayActions);
      section.append(header);
      if (!day.activities.length) section.append(nav('p', 'Chưa có hoạt động trong ngày này.', 'planner-empty'));
      const warnings = M.conflicts(day.activities);
      const stopNumbers = typeof M.mapStopNumbers === 'function' ? M.mapStopNumbers(day.activities) : new Map();
      const timeline = nav('ol', null, 'planner-activities');
      let lastMapStop = null;
      day.activities.forEach((activity, index) => {
        const isMapEligible = typeof M.isMapStop === 'function' ? M.isMapStop(activity) : true;
        const stopNum = stopNumbers.get(String(activity.id)) ?? null;
        if (plan.manualSchedule && index>0) {
          const result=manualEditor.inspect(day.activities[index-1],activity,plan.intraCityTransportMode);
          const leg=nav('li',result.text,'manual-leg'+(result.error?' has-error':''));
          timeline.append(leg);
        }
        if (!plan.manualSchedule && isMapEligible && lastMapStop && (day.activities[index - 1] === lastMapStop ||
            routeLegsByKey.get(`${lastMapStop.id}->${activity.id}`)?.skipped)) {
          const prevNum = stopNumbers.get(String(lastMapStop.id)) ?? index;
          timeline.append(renderLegBanner(plan, day, lastMapStop, activity, index, editing, prevNum, stopNum ?? (index + 1)));
        }
        timeline.append(renderActivity(plan, day, activity, index, editing, plan.manualSchedule ? S.activityError(activity) : warnings.get(activity.id), plan.manualSchedule ? index+1 : stopNum));
        if (isMapEligible) lastMapStop = activity;
      });
      section.append(timeline);
      return section;
    }));
  }

  function editAccess(dayId,stopId,apply) {
    const plan = shown();
    const next = clonePlanSnapshot(plan);
    const activity = next?.days.find(d=>String(d.id) === dayId)?.activities.find(a=>String(a.id) === stopId);
    if (!activity) return;
    apply(activity);
    if (mode === 'proposal') {
      pushUndo(plan);
      proposal = M.normalize(next);
      render();
      saveVirtualDraft();
    } else update(next);
    status('Đã cập nhật lối tiếp cận cho chuyến đi này. Bạn có thể hoàn tác.');
  }

  function replacementFields(previous, id, place) {
    if (!previous && !place) return {};
    const samePlace = previous && place && (previous.placeId || previous.place_id || null) === id;
    const image = place?.image_url || place?.imageUrl || null;
    const coordStatus = place?.coord_status ?? place?.coordStatus;
    const accessPoint = place?.accessPoint ?? place?.access_point ?? null;
    const accessUnknown = Boolean(place?.accessUnknown || place?.access_unknown);
    const ferry = Boolean(place?.ferryRequired || place?.ferry_required);
    const routing = {
      coord_status:coordStatus, coordStatus, approximate:!!place?.approximate,
      accessPoint, access_point:accessPoint, accessUnknown, access_unknown:accessUnknown,
      accessChoice:samePlace ? previous.accessChoice : undefined,
      accessPointIds:place?.accessPointIds || (samePlace ? previous.accessPointIds : undefined),
      accessPoints:undefined, access_points:undefined,
      ferryRequired:ferry, ferry_required:ferry
    };
    if (samePlace) return routing;
    return {
      ...routing,
      googleMapsDirectionsUrl:null, google_maps_directions_url:null, googleMapsUrl:null, google_maps_url:null,
      googlePlaceId:place?.google_place_id || null, google_place_id:place?.google_place_id || null,
      imageUrl:image, image_url:image,
      mainDish:null, recommendedDishes:[], menuVerified:false, unverifiedVenue:false, isFamousVenue:false,
      opening_hours:place?.opening_hours || null, showOnMap:!!place
    };
  }

  function buildGoogleMapsDirectionsHref(activity) {
    const point = window.TravelPlannerMap?.routingPoint?.(activity);
    if (!point || !M.isMapStop(activity)) return null;
    const mode = ['transport', 'di_chuyen'].includes(activity.type) ? activity.transportMode || transportMode : transportMode;
    const travelmode = {car:'driving',bike:'bicycling',foot:'walking',motorbike:'two-wheeler'}[mode];
    if (!travelmode) return null;
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(point.join(',')) + '&travelmode=' + travelmode;
  }

  function buildGoogleMapsHref(activity) {
    if (window.TravelPlannerMap?.blockedPoint?.(activity)) return null;
    if (activity.googleMapsUrl && /^https:\/\/www\.google\.com\/maps\//.test(activity.googleMapsUrl)) {
      return activity.googleMapsUrl;
    }
    const name = String(activity.place || activity.title || '').trim();
    const addr = String(activity.address || '').trim();
    const isUnverified = !addr || /^chưa xác minh/i.test(addr);
    const gid = activity.googlePlaceId || activity.google_place_id;
    if (gid) {
      const q = [name, isUnverified ? '' : addr].filter(Boolean).join(', ') || name;
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}&query_place_id=${encodeURIComponent(gid)}`;
    }
    const coord = M.coordinates(activity);
    if (coord) {
      return `https://www.google.com/maps/search/?api=1&query=${coord.lat},${coord.lng}`;
    }
    if (name && !isUnverified) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${addr}`)}`;
    }
    return null;
  }

  function formatDurationBadge(activity, from, to) {
    let mins = Number(activity.durationMinutes);
    if (!Number.isFinite(mins) && from && to) {
      const [sh, sm] = from.split(':').map(Number);
      const [eh, em] = to.split(':').map(Number);
      if (Number.isFinite(sh) && Number.isFinite(eh)) {
        const diff = (eh * 60 + em) - (sh * 60 + sm);
        if (diff > 0) mins = diff;
      }
    }
    if (!Number.isFinite(mins) || mins <= 0) return '';
    const h = Math.floor(mins / 60), m = mins % 60;
    const text = [h ? `${h} giờ` : '', m ? `${m} phút` : ''].filter(Boolean).join(' ');
    return `Thời lượng: ${text}${activity.isLargeAttraction ? ' · Điểm lớn' : ''}`;
  }

  let durationPreviewState = null;

  async function requestDurationPreview(day, activity, deltaMinutes) {
    try {
      const res = await API.request('/trips/adjust-duration', {
        method: 'POST',
        body: JSON.stringify({
          day,
          activityId: activity.id,
          deltaMinutes,
          transport: current?.transport || transportMode || 'car',
          pinnedIds: (day.activities || []).filter(a => a.isPinned).map(a => a.id)
        })
      });
      if (res?.data) {
        durationPreviewState = res.data;
        render();
        return;
      }
    } catch { /* fallback to client-side local preview */ }
    // Local fallback when offline
    const [from, to] = M.times(activity);
    const parseMin = s => { const p = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return p ? Number(p[1]) * 60 + Number(p[2]) : null; };
    const fmtMin = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const startMin = parseMin(from) ?? 540;
    const oldEnd = parseMin(to) ?? (startMin + 90);
    const newDur = Math.max(30, Math.min(600, (oldEnd - startMin) + deltaMinutes));
    const newEnd = Math.min(22 * 60 + 30, startMin + newDur);
    const nextActs = day.activities.map(a => ({ ...a }));
    const idx = nextActs.findIndex(a => String(a.id) === String(activity.id));
    if (idx < 0) return;
    nextActs[idx].start_time = fmtMin(startMin);
    nextActs[idx].end_time = fmtMin(newEnd);
    nextActs[idx].time = `${nextActs[idx].start_time} - ${nextActs[idx].end_time}`;
    nextActs[idx].durationMinutes = newEnd - startMin;
    let cursor = newEnd;
    const shifted = [];
    for (let i = idx + 1; i < nextActs.length; i++) {
      const a = nextActs[i];
      const [af, at] = M.times(a);
      const aStart = parseMin(af), aEnd = parseMin(at);
      const aDur = aStart != null && aEnd != null && aEnd > aStart ? aEnd - aStart : 60;
      const earliest = cursor + 15;
      if (aStart == null || aStart < earliest) {
        const before = a.time;
        a.start_time = fmtMin(earliest);
        a.end_time = fmtMin(Math.min(23 * 60 + 55, earliest + aDur));
        a.time = `${a.start_time} - ${a.end_time}`;
        shifted.push({ activityId: a.id, place: a.place || a.title, before, after: a.time });
        cursor = Math.min(23 * 60 + 55, earliest + aDur);
      } else {
        cursor = aEnd || (aStart + aDur);
      }
    }
    durationPreviewState = {
      day: day.day,
      dayId: day.id,
      targetActivityId: activity.id,
      targetPlace: activity.place || activity.title,
      oldDurationMinutes: oldEnd - startMin,
      newDurationMinutes: newEnd - startMin,
      deltaMinutes,
      newDepartureTime: nextActs[idx].end_time,
      newDayEndTime: nextActs[nextActs.length - 1]?.end_time || null,
      shiftedActivities: shifted,
      conflicts: [],
      hasConflicts: false,
      previewDay: { ...day, activities: nextActs }
    };
    render();
  }

  function openInlineActivityEditor(day, activity) {
    if (!canEdit() || !day || !activity) return;
    const [from, to] = M.times(activity);
    inlineEditorState = {
      dayId: String(day.id),
      activityId: String(activity.id),
      place: activity.title || activity.place || '',
      address: activity.address || '',
      start: from || '',
      end: to || '',
      notes: activity.notes || activity.description || '',
      selectedPlace: null,
      searchResults: [],
      searchStatus: '',
      saving: false,
      error: ''
    };
    render();
  }

  async function saveInlineActivityEditor(day, activity) {
    if (!inlineEditorState || inlineEditorState.saving) return;
    const ed = inlineEditorState;
    const cleanName = String(ed.place || '').trim();
    if (!cleanName) {
      ed.error = 'Vui lòng nhập tên địa điểm hoặc hoạt động.';
      render();
      return;
    }
    if (ed.end && !ed.start) {
      ed.error = 'Đã nhập giờ kết thúc nên cần nhập thêm giờ bắt đầu.';
      render();
      return;
    }
    if (ed.start && ed.end && ed.end <= ed.start) {
      ed.error = 'Giờ kết thúc phải sau giờ bắt đầu.';
      render();
      return;
    }

    if (current.manualSchedule) {
      const notes=ed.notes.trim();
      const next={...activity,title:cleanName,start_time:ed.start,end_time:ed.end,
        time:ed.start+' – '+ed.end,notes,description:notes};
      const index=day.activities.indexOf(activity), prev=day.activities[index-1], after=day.activities[index+1];
      const mode=current.intraCityTransportMode;
      ed.error=S.activityError(next) || (prev && manualEditor.inspect(prev,next,mode).error) ||
        (after?.start_time && manualEditor.inspect(next,after,mode).error);
      if (ed.error) { render(); return; }
      inlineEditorState=null;
      update({...current,days:current.days.map(d=>d!==day?d:
        {...d,activities:d.activities.map(a=>a===activity?next:a)})});
      return;
    }
    const picked = ed.selectedPlace;
    const unchangedPlace = !picked && cleanName === (activity.title || activity.place || '').trim();
    const nameChangedFromPicked = picked && nameKey(picked.name) !== nameKey(cleanName);
    const point = !nameChangedFromPicked && picked ? M.coordinates(picked) : null;
    const nextPlaceId = !nameChangedFromPicked && picked ? (picked.place_id || picked.placeId || picked.id || null) : null;
    const nextAddress = !nameChangedFromPicked && picked?.address
      ? picked.address
      : (nameChangedFromPicked ? '' : String(ed.address || '').trim());

    const placeChanges = unchangedPlace ? {} : {
      ...replacementFields(activity, nextPlaceId, nameChangedFromPicked ? null : picked),
      title: cleanName,
      place: !nameChangedFromPicked && picked?.name ? picked.name : cleanName,
      placeId: nextPlaceId,
      place_id: nextPlaceId,
      address: nextAddress || 'Chưa xác minh địa chỉ cụ thể',
      addressVerified: Boolean(nextAddress && !/^chưa xác minh/i.test(nextAddress)),
      lat: point?.lat ?? null,
      lng: point?.lng ?? null,
      latitude: point?.lat ?? null,
      longitude: point?.lng ?? null,
      locationStatus: point ? 'verified' : 'unverified',
      ambiguousChoices: undefined
    };
    const nextAct = {
      ...activity,
      ...placeChanges,
      start_time: ed.start || null,
      end_time: ed.end || null,
      time: [ed.start, ed.end].filter(Boolean).join(' – '),
      notes: String(ed.notes || '').trim(),
      description: String(ed.notes || '').trim() || activity.description || ''
    };

    const nextDays = current.days.map(d => String(d.id) === String(day.id)
      ? { ...d, activities: d.activities.map(a => String(a.id) === String(activity.id) ? nextAct : a) }
      : d);

    selected = String(activity.id);
    inlineEditorState = null;
    update({ ...current, days: nextDays });
    highlight();
    if (point && (point.lat !== activity.lat || point.lng !== activity.lng)) map?.focusStop?.(selected);
    if (activeTripId) status('Đã cập nhật tạm hoạt động. Nhấn “Lưu” để đồng bộ hoặc “Hoàn tác” để quay lại.');
  }

  function renderInlineActivityEditor(plan, day, activity, index) {
    const ed = inlineEditorState;
    const panel = nav('div', null, 'planner-inline-editor');
    panel.dataset.inlineEditor = String(activity.id);
    const head = nav('div', null, 'planner-inline-editor-head');
    head.append(nav('strong', 'Chỉnh sửa trực tiếp hoạt động'), button('Đóng', () => { inlineEditorState = null; render(); }, 'btn btn-ghost btn-sm'));
    panel.append(head);

    const placeInput = input('text', ed.place);
    placeInput.maxLength = 200;
    placeInput.placeholder = 'Tên địa điểm hoặc tìm trong danh mục…';
    placeInput.setAttribute('aria-label', 'Tên địa điểm hoặc hoạt động');
    placeInput.addEventListener('input', () => {
      ed.place = placeInput.value;
      ed.error = '';
    });

    const searchBtn = button('Tìm địa điểm trong danh mục', async () => {
      const q = (ed.place || '').trim();
      if (q.length < 2) {
        ed.searchStatus = 'Nhập ít nhất 2 ký tự để tìm địa điểm trong danh mục.';
        ed.searchResults = [];
        render();
        return;
      }
      const ver = ++inlinePlaceSearchVersion;
      ed.searchStatus = 'Đang tìm địa điểm…';
      render();
      try {
        const dayDest = (Array.isArray(day.destinations) && day.destinations[0]) || plan.destinations?.[0]?.name || plan.destination || '';
        const params = new URLSearchParams({ q, limit: '8', scope: dayDest ? 'day' : 'all' });
        if (dayDest) params.set('destination', dayDest);
        const res = await API.request('/places/search?' + params.toString());
        if (ver !== inlinePlaceSearchVersion || !inlineEditorState) return;
        ed.searchResults = Array.isArray(res?.data) ? res.data : [];
        ed.searchStatus = ed.searchResults.length ? 'Chọn một địa điểm để thay thế và gắn vị trí bản đồ:' : 'Không thấy điểm khớp trong danh mục; bạn vẫn có thể lưu tên tự nhập.';
      } catch {
        if (ver !== inlinePlaceSearchVersion || !inlineEditorState) return;
        ed.searchResults = [];
        ed.searchStatus = 'Chưa tìm được trong danh mục. Bạn vẫn có thể lưu tên tự nhập.';
      }
      render();
    }, 'btn btn-secondary btn-sm');

    const placeRow = nav('div', null, 'planner-quick-place-row');
    placeRow.append(placeInput);
    if (!plan.manualSchedule) placeRow.append(searchBtn);
    panel.append(label(plan.manualSchedule ? 'Tên hiển thị · dùng Sửa để đổi vị trí' : 'Địa điểm / Hoạt động', placeRow));

    if (ed.searchStatus) panel.append(nav('p', ed.searchStatus, 'planner-muted'));
    if (ed.searchResults?.length) {
      const resultsBox = nav('div', null, 'planner-inline-place-results');
      for (const item of ed.searchResults) {
        const opt = button(item.name, () => {
          ed.place = item.name;
          ed.address = item.specific_address || item.address || '';
          ed.selectedPlace = item;
          ed.searchResults = [];
          ed.searchStatus = item.coord_status === 'verified' ? 'Đã chọn địa điểm có tọa độ xác minh.' : 'Đã chọn địa điểm (chưa có tọa độ xác minh).';
          render();
        }, 'planner-place-option');
        const detailLine = [item.destination_name, item.specific_address || item.address, item.coord_status === 'verified' ? 'Có tọa độ' : 'Chưa có tọa độ'].filter(Boolean).join(' · ');
        if (detailLine) opt.append(nav('small', detailLine));
        resultsBox.append(opt);
      }
      panel.append(resultsBox);
    }

    const startInput = input('time', ed.start);
    startInput.setAttribute('aria-label', 'Giờ bắt đầu');
    startInput.addEventListener('input', () => { ed.start = startInput.value; ed.error = ''; });
    const endInput = input('time', ed.end);
    endInput.setAttribute('aria-label', 'Giờ kết thúc');
    endInput.addEventListener('input', () => { ed.end = endInput.value; ed.error = ''; });
    const timeGrid = nav('div', null, 'planner-inline-editor-grid');
    timeGrid.append(label('Giờ bắt đầu', startInput), label('Giờ kết thúc', endInput));
    panel.append(timeGrid);

    // Live conflict check preview against sibling activities
    const previewActs = day.activities.map(a => String(a.id) === String(activity.id)
      ? { ...a, start_time: ed.start || null, end_time: ed.end || null, time: [ed.start, ed.end].filter(Boolean).join(' – ') }
      : a);
    const previewConflict = M.conflicts(previewActs).get(activity.id);
    if (previewConflict) {
      panel.append(nav('p', 'Cảnh báo giờ: ' + previewConflict, 'planner-warning'));
    }

    const notesArea = nav('textarea');
    notesArea.value = ed.notes || '';
    notesArea.maxLength = 1200;
    notesArea.placeholder = 'Ghi chú hoạt động…';
    notesArea.setAttribute('aria-label', 'Ghi chú hoạt động');
    notesArea.addEventListener('input', () => { ed.notes = notesArea.value; });
    panel.append(label('Ghi chú', notesArea));

    if (ed.error) {
      const errEl = nav('p', ed.error, 'planner-feedback');
      errEl.setAttribute('data-error', '');
      panel.append(errEl);
    }

    const saveLabel = ed.saving ? 'Đang lưu…' : (ed.error ? 'Thử lưu lại' : 'Lưu thay đổi');
    const saveBtn = button(saveLabel, () => { void saveInlineActivityEditor(day, activity); }, 'btn btn-primary btn-sm');
    saveBtn.disabled = Boolean(ed.saving);
    const cancelBtn = button('Hủy', () => { inlineEditorState = null; render(); }, 'btn btn-ghost btn-sm');
    const controls = nav('div', null, 'planner-activity-actions');
    controls.append(saveBtn, cancelBtn);
    panel.append(controls);
    return panel;
  }

  function renderActivity(plan, day, activity, index, editing, warning, mapStopNumber = null) {
    const row = nav('li', null, 'planner-activity');
    row.dataset.activityId = String(activity.id);
    const aiPlan = isAiItinerary(plan);
    const [from, to] = M.times(activity);
    const coord = activity.isIntercityTransit ? null : M.coordinates(activity);
    const unpinned=activity.isIntercityTransit || (plan.manualSchedule && !coord);
    const kind = activity.isIntercityTransit ? 'other' : M.activityType(activity.type);
    const isFood = kind==='food';
    const isSpecialty = ['specialty','dac_san'].includes(activity.type);
    const isMapEligible = M.isMapStop(activity);
    const isFamousVenue = isFood && Boolean(activity.isFamousVenue);
    const left = nav('div', null, 'planner-activity-time');
    const dayIndex = Math.max(0, (plan?.days || []).indexOf(day));
    const dayColor = window.TravelPlannerMap?.colorForDay?.(dayIndex) || '#0f766e';

    if (kind!=='sightseeing' && !activity.isIntercityTransit) {
      if (isFood) row.classList.add('planner-activity--food');
      const badge = nav('span', null, isFood ? 'planner-meal-badge'+(isFamousVenue?' is-famous':'') :
        'planner-kind-badge planner-kind-'+kind);
      badge.title = M.activityTypes[kind];
      badge.setAttribute('aria-label', badge.title);
      const icon = document.createElement('i');
      icon.className = 'fa-solid '+M.activityIcon(kind);
      icon.setAttribute('aria-hidden','true');
      badge.append(icon);
      left.append(badge, nav('span', from ? [from, to].filter(Boolean).join(' – ') : 'Chưa đặt giờ'));
    } else {
      const displayNum = activity.isIntercityTransit ? index+1 : mapStopNumber ?? index+1;
      const stopNumBtn = nav('button', String(displayNum), 'planner-stop-number');
      stopNumBtn.type = 'button';
      stopNumBtn.disabled=!coord || !isMapEligible;
      stopNumBtn.style.setProperty('--map-day-color', dayColor);
      stopNumBtn.title = coord ? `Định vị điểm số ${displayNum} trên bản đồ` : `Điểm dừng số ${displayNum}`;
      stopNumBtn.addEventListener('click', () => focusActivityOnMap(activity, day));
      left.append(stopNumBtn, nav('span', from ? [from, to].filter(Boolean).join(' – ') : 'Chưa đặt giờ'));
    }

    const body = nav('div', null, 'planner-activity-body');
    let title;
    if (isFood) {
      title = nav('strong', activity.title || activity.place || 'Bữa ăn', 'planner-activity-food-title');
      body.append(title);
      const typeMeta = nav('div', null, 'planner-activity-type-row');
      typeMeta.append(nav('span', M.activityTypes[M.activityType(activity.type)] || 'Ăn uống', 'planner-muted'));
      if (isFamousVenue) {
        typeMeta.append(nav('span', 'Quán ăn nổi tiếng', 'planner-famous-badge'));
      }
      body.append(typeMeta);
    } else {
      title = unpinned ? nav('strong',activity.title) : button(activity.title || activity.place || 'Hoạt động', () => {
        focusActivityOnMap(activity, day);
      }, 'planner-activity-link');
      body.append(title);
      const typeMeta = nav('div', null, 'planner-activity-type-row');
      if (activity.isIntercityTransit) {
        const icon = nav('i',null,'fa-solid fa-route');
        icon.setAttribute('aria-hidden','true');
        typeMeta.append(icon);
      }
      typeMeta.append(nav('span', M.activityTypes[kind], 'planner-muted'));
      if (isSpecialty) {
        typeMeta.append(nav('span', 'Ghé thử / Mua quà', 'planner-specialty-badge'));
      }
      if (activity.largeAttractionTag || activity.isFullDayAttraction) {
        typeMeta.append(nav('span', activity.largeAttractionTag || 'Khu vui chơi / Du lịch quy mô lớn · Trải nghiệm trọn ngày', 'planner-large-tag'));
      }
      body.append(typeMeta);
    }

    const mapActions = nav('div', null, 'planner-activity-actions');
    if (plan.manualSchedule && activity.place && activity.title!==activity.place) body.append(nav('small',activity.place));
    if (activity.isIntercityTransit) {
      body.append(nav('p',(activity.transport || 'Di chuyển liên tỉnh')+
        (activity.distanceMeters?' · '+(activity.distanceMeters/1000).toFixed(1)+' km đường chim bay':''),'planner-muted'));
    } else if (plan.manualSchedule && !coord) {
      body.append(nav('p','Không gắn vị trí','planner-muted'));
    } else if (isFood) {
      // Mục 3: Hiển thị 1 dòng gọn gợi ý 2–3 món đặc sản/món địa phương đa dạng theo đúng tỉnh/bữa (không lặp 2 dòng trùng nhau).
      const mealDishes = Array.isArray(activity.recommendedDishes)
        ? activity.recommendedDishes.map(d => String(d || '').trim()).filter(Boolean).slice(0, 3)
        : [];
      if (mealDishes.length) {
        body.append(iconP('fa-solid fa-bowl-food', `Gợi ý món địa phương: ${mealDishes.join(', ')}`, 'planner-muted planner-meal-dishes'));
      }
      // Chỉ hiển thị địa chỉ + chỉ đường Google Maps khi là quán ăn nổi tiếng đã xác minh hoặc người dùng chủ động thêm.
      if (isMapEligible && coord) body.append(button('Xem quán trên bản đồ', () => focusActivityOnMap(activity, day), 'btn btn-secondary btn-sm planner-locate-btn'));
      if (isFamousVenue || isMapEligible) {
        const venueAddr = activity.address && !/^chưa xác minh/i.test(String(activity.address).trim())
          ? String(activity.address).trim()
          : '';
        if (venueAddr) {
          body.append(iconP('fa-solid fa-location-dot', venueAddr, 'planner-muted planner-activity-address'));
        }
        const dirHref = buildGoogleMapsDirectionsHref(activity);
        const gHref = buildGoogleMapsHref(activity);
        if (dirHref) {
          const dirLink = nav('a', 'Chỉ đường Google Maps ↗', 'planner-gmaps-secondary');
          dirLink.href = dirHref;
          dirLink.target = '_blank';
          dirLink.rel = 'noopener noreferrer';
          mapActions.append(dirLink);
        }
        if (gHref && gHref !== dirHref) {
          const gLink = nav('a', 'Xem trên Google Maps ↗', 'planner-gmaps-secondary');
          gLink.href = gHref;
          gLink.target = '_blank';
          gLink.rel = 'noopener noreferrer';
          mapActions.append(gLink);
        }
        if (mapActions.children.length) body.append(mapActions);
      } else if (activity.googleMapsUrl && /^https:\/\/www\.google\.com\/maps\//.test(activity.googleMapsUrl)) {
        const searchLink = nav('a', 'Tìm quán gần đây trên Google Maps ↗', 'planner-gmaps-secondary');
        searchLink.href = activity.googleMapsUrl;
        searchLink.target = '_blank';
        searchLink.rel = 'noopener noreferrer';
        mapActions.append(searchLink);
        body.append(mapActions);
      }
    } else {
      const displayAddr = activity.address && String(activity.address).trim()
        ? String(activity.address).trim()
        : 'Chưa xác minh địa chỉ cụ thể';
      if (coord) {
        const addrBtn = nav('button', null, 'planner-muted planner-activity-address is-clickable');
        addrBtn.type = 'button';
        addrBtn.title = 'Nhấn để phóng to vị trí chính xác trên bản đồ';
        const pinIcon = document.createElement('i');
        pinIcon.className = 'fa-solid fa-location-dot';
        pinIcon.setAttribute('aria-hidden', 'true');
        addrBtn.append(pinIcon, nav('span', ' ' + displayAddr));
        addrBtn.addEventListener('click', () => focusActivityOnMap(activity, day));
        body.append(addrBtn);
      } else {
        const addrLine = iconP('fa-solid fa-location-dot', displayAddr, 'planner-muted planner-activity-address');
        body.append(addrLine);
      }

      if (coord) {
        if (window.TravelPlannerMap?.needsAccess?.(activity)) body.append(nav('p',
          window.TravelAccess?.lookup(activity).length ? 'Ghim địa danh. Xem lối tiếp cận trên bản đồ.' :
            'Ghim nhận diện. Chưa xác minh lối vào hoặc bến đón.', 'planner-muted'));
        const locateBtn = button('Xem trên bản đồ', () => { focusActivityOnMap(activity, day); }, 'btn btn-secondary btn-sm planner-locate-btn');
        mapActions.append(locateBtn);
        const dirHref = buildGoogleMapsDirectionsHref(activity);
        if (dirHref) {
          const dirLink = nav('a', 'Chỉ đường Google Maps ↗', 'planner-gmaps-secondary');
          dirLink.href = dirHref;
          dirLink.target = '_blank';
          dirLink.rel = 'noopener noreferrer';
          mapActions.append(dirLink);
        }
        const gHref = buildGoogleMapsHref(activity);
        if (gHref && gHref !== dirHref) {
          const gLink = nav('a', dirHref ? 'Xem trên Google Maps ↗' : 'Mở Google Maps ↗', 'planner-gmaps-secondary');
          gLink.href = gHref;
          gLink.target = '_blank';
          gLink.rel = 'noopener noreferrer';
          mapActions.append(gLink);
        }
        body.append(mapActions);
      } else if (activity.locationStatus === 'ambiguous' && Array.isArray(activity.ambiguousChoices) && activity.ambiguousChoices.length) {
        const ambigBox = nav('div', null, 'planner-ambiguous-box');
        ambigBox.append(nav('strong', 'Chưa xác định vị trí — có nhiều địa điểm trùng tên. Chọn đúng nơi:'));
        const choicesWrap = nav('div', null, 'planner-ambiguous-choices');
        for (const ch of activity.ambiguousChoices) {
          const choiceLabel = [ch.name, ch.address || ch.destinationName].filter(Boolean).join(' · ');
          choicesWrap.append(button(choiceLabel, () => {
            if (!canEdit()) return;
            const nextDays = current.days.map(d => String(d.id) === String(day.id) ? {
              ...d,
              activities: d.activities.map(a => String(a.id) === String(activity.id) ? {
                ...a,
                ...replacementFields(a, ch.placeId || null, ch),
                place: ch.name,
                title: ch.name,
                placeId: ch.placeId || null,
                place_id: ch.placeId || null,
                address: ch.address || a.address,
                addressVerified: Boolean(ch.address),
                lat: ch.lat,
                lng: ch.lng,
                latitude: ch.lat,
                longitude: ch.lng,
                locationStatus: ch.lat != null && ch.lng != null ? 'verified' : 'unverified',
                ambiguousChoices: undefined
              } : a)
            } : d);
            update({ ...current, days: nextDays });
            if (ch.lat != null && ch.lng != null) focusActivityOnMap({ ...activity, lat: ch.lat, lng: ch.lng }, day);
          }, 'btn btn-secondary btn-sm'));
        }
        ambigBox.append(choicesWrap);
        body.append(ambigBox);
      } else {
        const unlocatedMsg = unlocatedNoticeId === String(activity.id)
          ? 'Chưa xác định vị trí — địa điểm này chưa có tọa độ xác minh trong dữ liệu nên chưa thể định vị trên bản đồ.'
          : 'Chưa xác định vị trí (chưa có tọa độ xác minh)';
        const text = nav('span', unlocatedMsg, 'planner-unlocated');
        if (editing) text.append(button('Chọn vị trí', () => openActivity(day.id, activity), 'btn btn-ghost btn-sm'));
        body.append(text);
        const fallbackDirHref = buildGoogleMapsDirectionsHref(activity);
        const fallbackMapHref = buildGoogleMapsHref(activity);
        if (fallbackDirHref || fallbackMapHref) {
          if (fallbackDirHref) {
            const dLink = nav('a', 'Chỉ đường Google Maps ↗', 'planner-gmaps-secondary');
            dLink.href = fallbackDirHref;
            dLink.target = '_blank';
            dLink.rel = 'noopener noreferrer';
            mapActions.append(dLink);
          }
          if (fallbackMapHref && fallbackMapHref !== fallbackDirHref) {
            const mLink = nav('a', 'Tìm trên Google Maps ↗', 'planner-gmaps-secondary');
            mLink.href = fallbackMapHref;
            mLink.target = '_blank';
            mLink.rel = 'noopener noreferrer';
            mapActions.append(mLink);
          }
          body.append(mapActions);
        }
      }
    }

    if (activity.mainDish && isFood && isFamousVenue) {
      body.append(iconP('fa-solid fa-utensils', `Món chính: ${activity.mainDish}`, 'planner-muted'));
    }
    if (activity.opening_hours) {
      body.append(iconP('fa-regular fa-calendar-check', `Giờ mở cửa: ${activity.opening_hours}`, 'planner-muted'));
    }
    if (activity.googleRating != null) {
      const gCount = activity.googleUserRatingCount ? ` (${activity.googleUserRatingCount} đánh giá)` : '';
      body.append(iconP('fa-solid fa-star', `Google Maps: ★ ${activity.googleRating}${gCount}`, 'planner-muted'));
    }
    const durBadge = formatDurationBadge(activity, from, to);
    if (durBadge) body.append(iconP('fa-regular fa-clock', durBadge, 'planner-muted'));
    // Local route metrics come from the live leg banner. Keep separate intercity notes.
    if (activity.travelNote && !/^Di chuyển ước tính/i.test(activity.travelNote)) {
      body.append(iconP('fa-solid fa-route', activity.travelNote, 'planner-muted'));
    }
    if (activity.detourWarning && !/^Vòng thêm ~/i.test(activity.detourWarning)) body.append(iconP('fa-solid fa-triangle-exclamation', activity.detourWarning, 'planner-warning'));
    if (activity.description || activity.notes) body.append(nav('p', activity.notes || activity.description, 'planner-activity-notes'));
    if (!aiPlan) {
      const cost = M.amount(activity);
      body.append(nav('p', cost == null ? 'Chi phí chưa nhập' : (cost === 0 ? 'Dự kiến 0 ₫ (Miễn phí)' : 'Dự kiến ' + money(cost)), 'planner-muted'));
      if (activity.costNote) body.append(nav('p', activity.costNote, 'planner-muted'));
    }
    if ((activity.placeMatch === 'ambiguous' || activity.locationStatus === 'ambiguous') && !(activity.ambiguousChoices?.length)) {
      body.append(nav('p', 'Chưa xác định vị trí — có nhiều địa điểm trùng tên. Hãy chọn đúng địa điểm.', 'planner-warning'));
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
      const quickEditBtn = button('Chỉnh nhanh', () => {
        if (inlineEditorState?.activityId === String(activity.id)) {
          inlineEditorState = null;
          render();
        } else {
          openInlineActivityEditor(day, activity);
        }
      }, 'btn btn-secondary btn-sm planner-inline-edit-btn');
      if (plan.manualSchedule) actions.append(button('Chèn trước',()=>openActivity(day.id,null,null,index)));
      if (!activity.isIntercityTransit || !plan.manualSchedule) actions.append(quickEditBtn);
      actions.append(button('Sửa', () => openActivity(day.id, activity)), up, down);
      const pinBtn = button('', () => {
        update({
          ...current,
          days: current.days.map(d => d.id === day.id ? {
            ...d,
            activities: d.activities.map(a => a.id === activity.id ? { ...a, isPinned: !a.isPinned } : a)
          } : d)
        });
      }, 'btn btn-ghost btn-sm');
      pinBtn.innerHTML = activity.isPinned
        ? '<i class="fa-solid fa-thumbtack" aria-hidden="true"></i> Đã ghim'
        : '<i class="fa-solid fa-thumbtack" aria-hidden="true" style="opacity:0.55;"></i> Ghim giờ';
      if (!plan.manualSchedule) actions.append(
        button('Ở lâu hơn (+2g)', () => requestDurationPreview(day, activity, 120), 'btn btn-ghost btn-sm'),
        button('Rút ngắn (-30p)', () => requestDurationPreview(day, activity, -30), 'btn btn-ghost btn-sm'),
        pinBtn
      );
      if (plan.days.length > 1) {
        const move = select([['', 'Chuyển ngày…'], ...plan.days.filter(item => item.id !== day.id)
          .map(item => [String(item.id), 'Đầu ngày ' + item.day])]);
        move.setAttribute('aria-label', 'Chuyển ' + title.textContent + ' sang ngày khác');
        move.addEventListener('change', () => { if (move.value) moveItem(day, activity, move.value, 0); });
        actions.append(move);
      }
      actions.append(button('Xóa', async () => {
        if (!(await window.appConfirm('Xóa hoạt động “' + title.textContent + '”?', { title: 'Xóa hoạt động', confirmText: 'Xóa', danger: true }))) return;
        selected = null;
        update({
          ...current, days: current.days.map(item => item.id === day.id
            ? { ...item, activities: plan.manualSchedule ? S.remove(item.activities,index) : item.activities.filter(entry => entry.id !== activity.id) } : item)
        });
      }, 'btn btn-ghost btn-sm'));
      body.append(actions);
      if (inlineEditorState && inlineEditorState.dayId === String(day.id) && inlineEditorState.activityId === String(activity.id)) {
        body.append(renderInlineActivityEditor(plan, day, activity, index));
      }
    }

    // Inline preview when adjusting duration ("Ở lâu hơn / Rút ngắn")
    if (durationPreviewState && String(durationPreviewState.targetActivityId) === String(activity.id) && String(durationPreviewState.dayId) === String(day.id)) {
      const box = nav('div', null, 'planner-duration-preview');
      box.append(nav('strong', `Xem trước điều chỉnh thời lượng (${durationPreviewState.oldDurationMinutes}p → ${durationPreviewState.newDurationMinutes}p)`));
      box.append(nav('p', `Giờ rời điểm mới: ${durationPreviewState.newDepartureTime || '—'} · Kết thúc ngày dự kiến: ${durationPreviewState.newDayEndTime || '—'}`, 'planner-muted'));
      for (const sh of (durationPreviewState.shiftedActivities || [])) {
        box.append(nav('p', `• ${sh.place}: ${sh.before || '—'} → ${sh.after}`, 'planner-muted'));
      }
      for (const c of (durationPreviewState.conflicts || [])) {
        box.append(iconP('fa-solid fa-triangle-exclamation', c.reason, 'planner-warning'));
      }
      const previewBtns = nav('div', null, 'planner-activity-actions');
      previewBtns.append(
        button('Áp dụng thay đổi', () => {
          const appliedDay = durationPreviewState.previewDay;
          durationPreviewState = null;
          update({ ...current, days: current.days.map(d => String(d.id) === String(day.id) ? appliedDay : d) });
        }, 'btn btn-primary btn-sm'),
        button('Hủy', () => { durationPreviewState = null; render(); }, 'btn btn-ghost btn-sm')
      );
      if (durationPreviewState.conflicts?.length) {
        const firstConflict = durationPreviewState.conflicts[0];
        previewBtns.append(button(`Bỏ "${firstConflict.place}" & áp dụng`, () => {
          const appliedDay = {
            ...durationPreviewState.previewDay,
            activities: durationPreviewState.previewDay.activities.filter(a => String(a.id) !== String(firstConflict.activityId))
          };
          durationPreviewState = null;
          update({ ...current, days: current.days.map(d => String(d.id) === String(day.id) ? appliedDay : d) });
        }, 'btn btn-secondary btn-sm'));
      }
      body.append(box);
    }

    row.append(left, body);
    return row;
  }

  function moveItem(day, activity, target, index) {
    let days = M.move(current.days, day.id, activity.id, target, index);
    if (current.manualSchedule) {
      const sameDay=String(day.id)===String(target);
      days=days.map(d=>d.id!==day.id ? d : {...d,activities:sameDay
        ? d.activities.map(S.clearTime) : S.remove(day.activities,day.activities.indexOf(activity))});
    }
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
    if (!isAiItinerary(plan)) {
      summary.append(nav('p', 'Chi phí dự kiến · ' + costLabel(plan.days)));
    }
    const budget = plan.budget ?? plan.settings?.budget;
    const total = plan.totalBudget;
    if (budget != null) {
      summary.append(nav('p',
        'Ngân sách · ' + money(budget) + (plan.budgetUnit === 'per_person' ? ' mỗi người · ' + money(total) + ' cả đoàn' : ' cả đoàn'),
        'planner-muted'));
    }
    if (plan.summary) summary.append(nav('p', plan.summary, 'planner-activity-notes'));
    if (plan.notes) summary.append(nav('p', plan.notes, 'planner-activity-notes'));
    const tripSpecs = Array.isArray(plan.tripLocalSpecialties) && plan.tripLocalSpecialties.length
      ? plan.tripLocalSpecialties
      : (Array.isArray(plan.settings?.tripLocalSpecialties) ? plan.settings.tripLocalSpecialties : []);
    if (tripSpecs.length) {
      const specBox = nav('div', null, 'planner-overview-specialties');
      const specHeading = nav('h3');
      const awardIcon = document.createElement('i');
      awardIcon.className = 'fa-solid fa-award';
      awardIcon.setAttribute('aria-hidden', 'true');
      specHeading.append(awardIcon, nav('span', ' Đặc sản địa phương gợi ý'));
      specBox.append(specHeading);
      const specList = nav('ul');
      for (const entry of tripSpecs) {
        if (!entry?.dishes?.length) continue;
        const labelText = entry.province ? `${entry.province}: ${entry.dishes.join(', ')}` : entry.dishes.join(', ');
        specList.append(nav('li', labelText));
      }
      if (specList.children.length) {
        specBox.append(specList);
        summary.append(specBox);
      }
    }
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
      const cover = input('file');
      cover.accept = 'image/jpeg,image/png,image/webp,image/gif';
      const remove = input('checkbox');
      const fields = nav('div', null, 'planner-fields');
      fields.append(label('Tên chuyến đi', title), label('Đổi ảnh bìa', cover));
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
          const uploadedCover = cover.files[0] ? await readImage(cover.files[0]) : null;
          update({
            ...current,
            title: title.value.trim(),
            coverImage: uploadedCover ?? (remove.checked ? null : current.coverImage)
          });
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
          update(M.normalize({
            ...current, days: updated.days, assumptions: updated.assumptions ?? current.assumptions,
            budgetSuggestions: updated.budgetSuggestions ?? current.budgetSuggestions
          }));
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
          const btn = event.currentTarget;
          if (!(await window.appConfirm('Xóa khoản chi này?', { title: 'Xóa khoản chi', confirmText: 'Xóa', danger: true }))) return;
          btn.disabled = true;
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
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      return Promise.reject(new Error('Chọn ảnh JPEG, PNG, WebP hoặc GIF tối đa 5 MB.'));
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

  function activeDayDestinationName(day) {
    if (!day) return current?.destinations?.[0]?.name || current?.destination || '';
    if (Array.isArray(day.destinations) && day.destinations.length) return day.destinations[0];
    if (day.destination) return day.destination;
    const fromAct = (day.activities || []).find(a => a.destination_name)?.destination_name;
    return fromAct || current?.destinations?.[0]?.name || current?.destination || '';
  }

  function syncActivityModeUI() {
    if (!activityEditor) return;
    const isCatalog = activityEditor.mode === 'catalog';
    const hasPlace = Boolean(activityEditor.place);
    const customTitle = Boolean($('activity-custom-title-toggle')?.checked);

    $('activity-mode-catalog')?.setAttribute('aria-pressed', String(isCatalog));
    $('activity-mode-freeform')?.setAttribute('aria-pressed', String(!isCatalog));
    if ($('activity-catalog-section')) $('activity-catalog-section').hidden = !isCatalog;
    if ($('activity-selected-card')) $('activity-selected-card').hidden = !(isCatalog && hasPlace);
    if ($('activity-custom-title-wrap')) $('activity-custom-title-wrap').hidden = !(isCatalog && hasPlace);

    // Eliminate duplicate inputs: in Catalog mode hide Tên hoạt động & Địa chỉ unless user explicitly requests a custom title
    const showNameField = !isCatalog || customTitle;
    const showAddressField = !isCatalog;
    if ($('activity-name-field')) $('activity-name-field').hidden = !showNameField;
    if ($('activity-address-field')) $('activity-address-field').hidden = !showAddressField;
    if ($('activity-manual-fields')) $('activity-manual-fields').hidden = !showNameField && !showAddressField;
    if ($('activity-name-req')) $('activity-name-req').hidden = isCatalog;

    const scopeHint = $('activity-scope-hint');
    if (scopeHint) {
      const selectedProv = $('activity-province-select')?.value || '';
      const scheduled = activityEditor.scheduledProvinces || [];
      scopeHint.textContent = selectedProv
        ? `Đang giới hạn tìm kiếm trong ${selectedProv}.`
        : (scheduled.length
          ? `Đang tìm trong các tỉnh/thành đã lên lịch: ${scheduled.join(' → ')}. Khi chọn địa điểm, tỉnh thành tương ứng sẽ tự động hiển thị bên trên.`
          : 'Chọn địa điểm từ danh mục hoặc chuyển sang Hoạt động tự do.');
    }
  }

  function syncPhotoPreviewUI() {
    if (!activityEditor) return;
    const ps = activityEditor.photoState;
    const wrap = $('activity-image-preview-wrap');
    const previewImg = $('activity-image-preview');
    const removeCheckField = $('activity-remove-image-field');
    const removeCheck = $('activity-remove-image');
    const retryBtn = $('activity-retry-upload');
    const uploadStatus = $('activity-upload-status');

    const activeSrc = (!ps.removed && (ps.previewUrl || ps.uploadedUrl || ps.existingUrl)) ||
      (current?.manualSchedule && manualEditor.fallback());
    if (wrap && previewImg) {
      wrap.hidden = !activeSrc;
      if (activeSrc) previewImg.src = activeSrc;
    }
    if (removeCheckField) removeCheckField.hidden = true; // Replaced by clearer preview + Bỏ ảnh button
    if (removeCheck) removeCheck.checked = Boolean(ps.removed);
    if (retryBtn) retryBtn.hidden = !(ps.uploadError && ps.pendingDataUrl && !ps.uploading);
    if (uploadStatus) {
      if (ps.uploading) {
        uploadStatus.textContent = 'Đang tải ảnh lên máy chủ…';
        uploadStatus.toggleAttribute('data-error', false);
      } else if (ps.uploadError) {
        uploadStatus.textContent = 'Lỗi tải ảnh: ' + ps.uploadError;
        uploadStatus.toggleAttribute('data-error', true);
      } else if (ps.uploadedUrl) {
        uploadStatus.textContent = 'Đã tải ảnh lên máy chủ. Nhấn “Lưu hoạt động” để lưu thay đổi.';
        uploadStatus.toggleAttribute('data-error', false);
      } else {
        uploadStatus.textContent = '';
        uploadStatus.toggleAttribute('data-error', false);
      }
    }
  }

  async function uploadPendingActivityImage() {
    if (!activityEditor?.photoState?.pendingDataUrl) return null;
    const ps = activityEditor.photoState;
    if (ps.uploadedUrl) return ps.uploadedUrl;
    if (typeof API.upload?.image !== 'function') {
      return ps.pendingDataUrl;
    }
    const pending=ps.pendingDataUrl;
    ps.uploading = true;
    ps.uploadError = '';
    syncPhotoPreviewUI();
    try {
      const result = await API.upload.image(pending);
      if (ps.pendingDataUrl!==pending || ps.removed) return null;
      if (!result?.success || !result?.url) {
        throw new Error(result?.error || 'Máy chủ chưa trả về đường dẫn ảnh hợp lệ.');
      }
      uploaded.set(ps.pendingDataUrl, result.url);
      ps.uploadedUrl = result.url;
      ps.uploadError = '';
      return result.url;
    } catch (err) {
      if (ps.pendingDataUrl===pending) ps.uploadError = err?.message || 'Không thể tải ảnh lên máy chủ.';
      return null;
    } finally {
      if (ps.pendingDataUrl===pending) ps.uploading = false;
      syncPhotoPreviewUI();
    }
  }

  async function handleActivityImageChange() {
    const file = $('activity-image')?.files?.[0];
    if (!file || !activityEditor) return;
    const ps = activityEditor.photoState;
    ps.uploadError = '';
    try {
      const dataUrl = await readImage(file);
      if (activityEditor?.photoState!==ps || $('activity-image').files?.[0]!==file) return;
      ps.previewUrl = dataUrl;
      ps.pendingDataUrl = dataUrl;
      ps.uploadedUrl = uploaded.get(dataUrl) || null;
      ps.removed = false;
      syncPhotoPreviewUI();
      if (!ps.uploadedUrl && API.auth.getToken() && typeof API.upload?.image === 'function') {
        await uploadPendingActivityImage();
      }
    } catch (err) {
      ps.uploadError = err.message || 'Ảnh không hợp lệ.';
      ps.pendingDataUrl = null;
      syncPhotoPreviewUI();
    }
  }

  function setPlace(place, populate = true) {
    activityEditor.place = place;
    const point = M.coordinates(place);
    if ($('activity-clear-place')) $('activity-clear-place').hidden = !place;
    if (place && $('activity-province-select') && Array.isArray(activityEditor.scheduledProvinces)) {
      const candidates = [place.destination_name, place.destinationName, place.official_name, place.area].filter(Boolean);
      const matched = activityEditor.scheduledProvinces.find(prov =>
        candidates.some(c => stripProvincePrefix(c) === stripProvincePrefix(prov) || nameKey(c).includes(stripProvincePrefix(prov)))
      );
      if (matched) $('activity-province-select').value = matched;
    }
    const areaLine = place
      ? [
        place.former_area_note || (place.former_province ? `Khu vực ${place.former_province}` : ''),
        place.official_name || place.destination_name || place.area,
        place.address,
        point ? 'Đã xác minh tọa độ' : 'Chưa có tọa độ trong danh mục'
      ].filter(Boolean).join(' · ')
      : '';
    if ($('activity-selected-name')) $('activity-selected-name').textContent = place?.name || '';
    if ($('activity-selected-meta')) $('activity-selected-meta').textContent = areaLine;
    if ($('activity-location-status')) {
      $('activity-location-status').textContent = place
        ? (point ? 'Địa điểm đã có tọa độ để hiển thị ghim trên bản đồ.' : 'Địa điểm chưa có tọa độ xác minh trong danh mục.')
        : 'Chọn địa điểm từ danh mục để gắn ghim bản đồ hoặc chuyển sang Hoạt động tự do.';
    }
    if (populate && place) {
      const title = $('activity-name');
      if (!title.value || title.value === activityEditor.lastPlaceName || !$('activity-custom-title-toggle')?.checked) {
        title.value = place.name;
      }
      $('activity-address').value = place.address || '';
      activityEditor.lastPlaceName = place.name;
      $('activity-place-search').value = place.name;
    }
    syncActivityModeUI();
  }

  function getScheduledTripProvinces(plan = current, fallbackDay = null) {
    const provs = [];
    const seen = new Set();
    const pushProv = raw => {
      const s = String(raw || '').trim();
      if (!s) return;
      const resolved = resolveCurrent34Province(s);
      const label = resolved?.name || s;
      const key = stripProvincePrefix(label);
      if (!key || seen.has(key)) return;
      seen.add(key);
      provs.push(label);
    };
    pushProv(plan?.startingLocation);
    for (const d of (plan?.destinations || [])) pushProv(typeof d === 'string' ? d : d?.name);
    if (!provs.length && plan?.destination) {
      for (const piece of String(plan.destination).split(/\s*→\s*/)) pushProv(piece);
    }
    if (!provs.length && fallbackDay) pushProv(activeDayDestinationName(fallbackDay));
    return provs;
  }

  const S=window.ManualSchedule;
  const manualEditor=window.createManualEditor?.({
    $,M,nav,button,label,input,select,plan:()=>current,editor:()=>activityEditor, tourismLabels:TOURISM_CODE_LABELS,
    directory:getProvinceDirectory,resolve:resolveCurrent34Province,center:findProvinceCoord,update,
    refresh() {
      const plan=shown();
      if (!plan?.manualSchedule || mode==='create') return;
      refreshLegBanners();
      map?.update(plan.days, activeDay==='overview'?'all':activeDay,plan.intraCityTransportMode,{manual:manualEditor});
    },
    photo:syncPhotoPreviewUI,upload:uploadPendingActivityImage,imageUrl,feedback,
    commit(item,day,activities) {
      selected=String(item.id);
      update({...current,days:current.days.map(d=>d.id===day.id?{...d,activities}:d)});
      highlight(true);
    }
  });

  function openActivity(dayId, activity, place, index) {
    const day = current.days.find(item => String(item.id) === String(dayId));
    if (!day || !canEdit()) return false;
    ++searchVersion;
    if (!current.manualSchedule) manualEditor?.restoreSharedFields();
    $('planner-activity-form').reset();
    $('activity-results').replaceChildren();
    feedback('activity-feedback', '');
    const [start, end] = M.times(activity || {});
    $('planner-activity-heading').textContent = (activity ? 'Sửa hoạt động' : 'Thêm hoạt động') + ' · Ngày ' + day.day;
    $('activity-type').value = activity ? M.activityType(activity.type) : 'sightseeing';
    $('activity-name').value = activity?.title || activity?.place || '';
    $('activity-address').value = activity?.address || '';
    const existingCost = activity ? M.amount(activity) : null;
    if ($('activity-cost')) $('activity-cost').value = existingCost != null ? String(existingCost) : '';
    $('activity-start').value = start;
    $('activity-end').value = end;
    $('activity-end').disabled = activity != null && !end;
    $('activity-end').setCustomValidity('');
    $('activity-unknown-end').checked = activity != null && !end;
    $('activity-notes').value = activity?.notes || activity?.description || '';

    const scheduledProvinces = getScheduledTripProvinces(current, day);
    const provSelect = $('activity-province-select');
    if (provSelect) {
      provSelect.replaceChildren();
      provSelect.add(new Option(
        scheduledProvinces.length
          ? `Tất cả tỉnh/thành trong hành trình (${scheduledProvinces.join(', ')})`
          : '-- Chọn tỉnh / thành phố --',
        ''
      ));
      for (const prov of scheduledProvinces) {
        provSelect.add(new Option(prov, prov));
      }
      const existingDest = place?.destination_name || activity?.destination_name || '';
      const matchedExisting = existingDest
        ? scheduledProvinces.find(p => stripProvincePrefix(p) === stripProvincePrefix(existingDest))
        : '';
      provSelect.value = matchedExisting || '';
    }

    const existingImg = imageUrl(activity?.imageUrl || activity?.image_url);
    const hasLinkedPlace = Boolean(place || activity?.place_id || activity?.placeId || M.coordinates(activity));
    const initialMode = (activity && !hasLinkedPlace) ? 'freeform' : 'catalog';
    const hasCustomTitle = Boolean(activity && hasLinkedPlace && activity.title && activity.place && activity.title !== activity.place);
    if ($('activity-custom-title-toggle')) $('activity-custom-title-toggle').checked = hasCustomTitle;

    activityEditor = {
      dayId: day.id,
      dayDestination: activeDayDestinationName(day),
      scheduledProvinces,
      activity,
      mode: initialMode,
      lastPlaceName: activity?.place,
      photoState: {
        existingUrl: existingImg || null,
        previewUrl: null,
        pendingDataUrl: null,
        uploadedUrl: null,
        removed: false,
        uploading: false,
        uploadError: ''
      }
    };

    if (manualEditor) {
      const manual=!!current.manualSchedule;
      $('planner-activity').classList.toggle('manual-edit',manual);
      $('activity-legacy-switch').hidden=manual;
      $('activity-unknown-end').closest('label').hidden=manual;
      $('activity-start').required=$('activity-end').required=manual;
      if (!manual) {
        for (const section of $('planner-activity').querySelectorAll('[data-manual-common]')) section.hidden=false;
        $('activity-save-btn').disabled=false;
      }
      if (manual) {
        $('activity-end').disabled=false;
        manualEditor.open(day,activity,index,place);
        return true;
      }
    }

    if (activity && hasLinkedPlace && !place) {
      setPlace({ ...activity, name: activity.place || activity.title }, false);
      $('activity-place-search').value = activity.place || activity.title;
    } else if (place) {
      activityEditor.mode = 'catalog';
      setPlace(place, true);
    } else {
      setPlace(null, false);
    }
    syncPhotoPreviewUI();
    syncActivityModeUI();
    $('planner-activity').showModal();
    return true;
  }

  function searchPlaces(allowEmpty = false) {
    if (!activityEditor) return;
    if (current?.manualSchedule) return allowEmpty ? manualEditor.lookup() : manualEditor.query();
    const query = $('activity-place-search').value.trim();
    const results = $('activity-results');
    const version = ++searchVersion;
    clearTimeout(searchTimer);
    results.replaceChildren();
    const selectedProv = $('activity-province-select')?.value?.trim() || '';
    const scheduled = activityEditor.scheduledProvinces || [];
    if (query.length < 1 && !allowEmpty) return;

    const params = new URLSearchParams({ q: query, limit: '20', scope: 'day' });
    if (['food','accommodation','sightseeing'].includes($('activity-type').value))
      params.set('activityType',$('activity-type').value);
    if (selectedProv) {
      // Trường hợp 1: giới hạn cứng trong tỉnh thành được chọn ở dropdown
      params.set('destination', selectedProv);
      const activeLeg = current?.destinations?.find(d => stripProvincePrefix(d.name) === stripProvincePrefix(selectedProv));
      if (activeLeg?.scopeMode === 'subset' && activeLeg.formerCodes?.length) {
        params.set('scopeMode', 'subset');
        params.set('formerCodes', activeLeg.formerCodes.join(','));
      }
    } else if (scheduled.length) {
      // Trường hợp 2: không chọn tỉnh trong dropdown -> giới hạn trong danh sách tỉnh thành đã lên lịch từ ngoài
      params.set('destinations', scheduled.join(','));
    } else if (activityEditor.dayDestination) {
      params.set('destination', activityEditor.dayDestination);
    }

    searchTimer = setTimeout(async () => {
      try {
        const res = await API.request('/places/search?' + params.toString());
        if (version !== searchVersion || !$('planner-activity').open) return;
        const data = res?.data || [];
        if (res?.scope?.note) {
          results.append(iconP('fa-regular fa-map', res.scope.note, 'planner-muted'));
        }
        for (const place of data) {
          const areaNote = place.former_area_note || [place.former_province, place.official_name || place.destination_name].filter(Boolean).join(' · ');
          const coordLabel = place.coord_status === 'verified' ? 'Có tọa độ' : 'Chưa có tọa độ';
          const details = [areaNote, place.address, coordLabel].filter(Boolean).join(' · ');
          const option = button(place.name, () => {
            setPlace(place, true);
            results.replaceChildren();
            feedback('activity-feedback', '');
          }, 'planner-place-option');
          if (details) option.append(nav('small', details));
          results.append(option);
        }
        if (!data.length) {
          const scopeLabel = selectedProv || (scheduled.length ? scheduled.join(', ') : activityEditor.dayDestination);
          results.append(nav('p', 'Không có kết quả phù hợp' + (scopeLabel ? ` trong phạm vi ${scopeLabel}.` : '.')));
        }
      } catch {
        if (version !== searchVersion) return;
        results.replaceChildren(
          nav('p', 'Dịch vụ tìm kiếm địa điểm đang gặp lỗi. Vui lòng thử lại.', 'planner-warning'),
          button('Thử tìm lại', () => searchPlaces(true), 'btn btn-secondary btn-sm')
        );
      }
    }, allowEmpty && !query ? 10 : 180);
  }

  async function saveActivity(event) {
    event.preventDefault();
    if (!activityEditor) return;
    if (current.manualSchedule) return manualEditor.save();
    const { dayId, activity, place, mode: editorMode, photoState } = activityEditor;
    const isCatalog = editorMode === 'catalog';
    const customTitleOn = Boolean($('activity-custom-title-toggle')?.checked);
    const typedTitle = $('activity-name').value.trim();
    const title = isCatalog ? (customTitleOn && typedTitle ? typedTitle : (place?.name || typedTitle)) : typedTitle;
    const start = $('activity-start').value;
    const end = $('activity-unknown-end').checked ? '' : $('activity-end').value;
    const rawCost = $('activity-cost').value.trim();

    feedback('activity-feedback', '');
    if (isCatalog && !place && !typedTitle) {
      feedback('activity-feedback', 'Vui lòng chọn một địa điểm trong danh mục hoặc chuyển sang “Hoạt động tự do”.', true);
      $('activity-place-search')?.focus();
      return;
    }
    if (!title) {
      feedback('activity-feedback', 'Vui lòng nhập tên hoạt động.', true);
      $('activity-name')?.focus();
      return;
    }
    if (end && !start) {
      feedback('activity-feedback', 'Đã nhập giờ kết thúc nên cần nhập thêm giờ bắt đầu.', true);
      $('activity-start')?.setCustomValidity?.('Cần nhập giờ bắt đầu trước khi đặt giờ kết thúc.');
      $('activity-start')?.focus();
      return;
    }
    if (end && start && end <= start) {
      const msg = 'Giờ kết thúc phải sau giờ bắt đầu.';
      $('activity-end').setCustomValidity(msg);
      $('activity-end').reportValidity();
      feedback('activity-feedback', msg, true);
      return;
    }
    if (rawCost !== '' && (!Number.isSafeInteger(Number(rawCost)) || Number(rawCost) < 0 || Number(rawCost) > 1e12)) {
      feedback('activity-feedback', 'Chi phí phải là số nguyên không âm hợp lệ (nhập 0 nếu miễn phí, để trống nếu chưa có).', true);
      $('activity-cost')?.focus();
      return;
    }

    const control = event.submitter || $('activity-save-btn');
    if (control) control.disabled = true;
    try {
      let image = null;
      const fileInputFile = $('activity-image')?.files?.[0];
      if (!photoState.removed) {
        if (photoState.pendingDataUrl) {
          const uploadedUrl = await uploadPendingActivityImage();
          if (!uploadedUrl) {
            feedback('activity-feedback', 'Không thể tải ảnh hoạt động lên máy chủ. Hãy bấm “Thử tải ảnh lại” hoặc “Bỏ ảnh”.', true);
            return;
          }
          image = uploadedUrl;
        } else if (fileInputFile) {
          const dataUrl = await readImage(fileInputFile);
          photoState.pendingDataUrl = dataUrl;
          photoState.previewUrl = dataUrl;
          const uploadedUrl = await uploadPendingActivityImage();
          if (!uploadedUrl) {
            feedback('activity-feedback', 'Không thể tải ảnh hoạt động lên máy chủ. Hãy bấm “Thử tải ảnh lại” hoặc “Bỏ ảnh”.', true);
            return;
          }
          image = uploadedUrl;
        } else if (photoState.uploadedUrl) {
          image = photoState.uploadedUrl;
        } else if (!$('activity-remove-image')?.checked) {
          image = photoState.existingUrl ?? activity?.imageUrl ?? activity?.image_url ?? null;
        }
      }

      const cost = rawCost === '' ? null : Number(rawCost);
      const activePlace = isCatalog ? place : null;
      const point = M.coordinates(activePlace);
      const placeId = activePlace?.place_id ?? activePlace?.placeId ??
        (activePlace?.id === activity?.id ? null : activePlace?.id ?? null);
      if (activity && (activity.placeId || activity.place_id) !== placeId &&
          !photoState.removed && !photoState.pendingDataUrl && !photoState.uploadedUrl && !fileInputFile) {
        image = activePlace?.image_url || activePlace?.imageUrl || null;
      }
      const notes = $('activity-notes').value.trim();
      const address = isCatalog ? (activePlace?.address || $('activity-address').value.trim()) : $('activity-address').value.trim();

      const next = {
        ...activity,
        ...replacementFields(activity, placeId, activePlace),
        id: activity?.id ?? M.id(),
        title,
        place: activePlace?.name || title,
        placeId,
        place_id: placeId,
        address,
        lat: point?.lat ?? null,
        lng: point?.lng ?? null,
        latitude: point?.lat ?? null,
        longitude: point?.lng ?? null,
        locationStatus: point ? 'verified' : 'unverified',
        destination_name: activePlace?.destination_name || activityEditor.dayDestination || '',
        area: activePlace?.destination_name || activePlace?.area || activityEditor.dayDestination || '',
        type: $('activity-type').value,
        start_time: start || null,
        end_time: end || null,
        time: [start, end].filter(Boolean).join(' – '),
        notes,
        description: notes,
        estimatedCost: cost,
        estimated_cost_vnd: cost,
        costUnknown: cost == null,
        imageUrl: image,
        image_url: image
      };
      const days = current.days.map(day => day.id === dayId ? {
        ...day, activities: activity ? day.activities.map(entry => entry.id === activity.id ? next : entry) : [...day.activities, next]
      } : day);
      selected = String(next.id);
      $('planner-activity').close();
      update({ ...current, days });
      highlight(true);
    } catch (error) {
      feedback('activity-feedback', error.message, true);
    } finally {
      if (control) control.disabled = false;
    }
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
    const fields = ['manualSchedule', ...(plan.manualSchedule?['flexible']:[]), 'title', 'destination', 'destinationId', 'scopeMode', 'formerCodes', 'formerNames',
      'startingLocation', 'coverImage', 'startDate', 'endDate', 'duration',
      'totalBudget', 'status', 'participants', 'travelStyles', 'travelStyle', 'travelPace', 'interests', 'notes', 'days', 'destinations',
      'endingLocation', 'returnToOrigin', 'budget', 'budgetUnit', 'budgetTier', 'transportMode', 'transport', 'legTransports', 'intraCityTransportMode', 'mustVisit', 'avoid', 'assumptions',
      'budgetSuggestions', 'generatedTitle', 'summary', 'isAiGenerated',
      'tripLocalSpecialties', 'optionalSpecialties', 'intercityTravelEstimates'];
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
        activities.push(image === original ? activity : { ...activity, imageUrl: image, image_url: image,
          ...(activity.personalImage===original ? {personalImage:image} : {}) });
      }
      if (plan.manualSchedule) {
        for (const [i,a] of activities.entries()) if (a.publishPlace) {
          manualEditor.linkPlace(activities,i,await manualEditor.publish(a),plan.intraCityTransportMode);
        }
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
    if (current.manualSchedule) {
      const error=manualEditor.problem(current);
      if (error) { status(error); keepWork(); return false; }
    }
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
        clearVirtualDraft();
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
          lastSavedSnapshot = clonePlanSnapshot(current);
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
        lastSavedSnapshot = clonePlanSnapshot(current);
        dirty = false;
        write(sessionStorage, pendingKey(), null);
      }
      render();
      return !dirty;
    } catch (error) {
      if (error.status === 401) login(complete);
      if (current.manualSchedule && error.status===400 && !activeTripId) creating=null;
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
    if ($('planner-undo')) $('planner-undo').disabled = saving;
    if ($('planner-discard-unsaved')) $('planner-discard-unsaved').disabled = saving;
    if ($('planner-start-trip')) $('planner-start-trip').disabled = saving;
    if ($('planner-share-community')) $('planner-share-community').disabled = saving;
  }

  async function startTrip() {
    if (!current || current.isOwner === false || saving) return;
    if (!API.auth.getToken()) { login(false); return; }
    if (current.manualSchedule) {
      const error=manualEditor.problem(current);
      if (error) { status(error); return; }
    }
    const previousStatus=current.status;
    current = { ...current, status: 'upcoming' };
    dirty = true;
    keepWork();
    const ok = await persist(false);
    if (!ok && current.manualSchedule && savedStatus!=='upcoming') {
      current={...current,status:previousStatus};
      keepWork();
    }
    if (ok) {
      savedStatus = 'upcoming';
      render();
      status('Chuyến đi đã chuyển sang trạng thái “Sắp khởi hành”. Chúc bạn có chuyến đi tuyệt vời!');
    }
  }

  async function completeTrip() {
    if (!current || current.isOwner === false || saving) return;
    if (typeof window.appConfirm === 'function') {
      const confirmed = await window.appConfirm('Xác nhận đánh dấu chuyến đi này là “Đã hoàn thành”? Sau khi hoàn thành bạn có thể chia sẻ trải nghiệm lên Cộng đồng.', {
        title: 'Hoàn tất chuyến đi',
        confirmText: 'Hoàn tất chuyến đi'
      });
      if (!confirmed) return;
    }
    const ok = await persist(true);
    if (ok) {
      savedStatus = 'completed';
      undoStack = [];
      workspace('preview', 'all');
      status('Chuyến đi đã hoàn thành!');
      openShareCommunityModal(current);
    }
  }

  let inviteReview;

  async function openShareCommunityModal(plan) {
    if (activeTripId && plan && savedStatus === 'completed') {
      inviteReview ||= window.TripReview.mount('planner-share', message => {
        status(message);
        window.showToast?.(message, 'success');
      });
      try {
        const {data} = await API.request('/trips/' + activeTripId);
        if (data.id === activeTripId) inviteReview(data);
      } catch (error) { status(error.message || 'Không tải được chuyến đi.'); }
    }
  }

  function resetInlineChat() {
    // Each proposal owns its own conversation, even when the draft ID is reused.
    inlineChatMessages = [];
    inlineChatPending = null;
    inlineChatBusy = false;
    inlineChatCollapsed = false;
    const input = $('planner-inline-chat-input');
    if (input) input.value = '';
    if ($('planner-inline-chat-status')) feedback('planner-inline-chat-status', '');
    $('planner-inline-chat-log')?.replaceChildren();
    const preview = $('planner-inline-chat-proposal');
    if (preview) {
      preview.hidden = true;
      preview.replaceChildren();
    }
  }

  function renderInlineChat(plan, editing) {
    const section = $('planner-inline-chat');
    if (!section) return;
    const allowed = Boolean(plan && (mode === 'proposal' || editing));
    section.hidden = !allowed;
    if (!allowed) return;

    const nextTripKey = activeTripId ? `trip:${activeTripId}` : `local:${requestId}`;
    if (inlineChatTripKey !== nextTripKey) {
      inlineChatTripKey = nextTripKey;
      resetInlineChat();
    }

    const body = $('planner-inline-chat-body');
    const toggleBtn = $('planner-inline-chat-toggle');
    if (body) body.hidden = inlineChatCollapsed;
    if (toggleBtn) {
      toggleBtn.textContent = inlineChatCollapsed ? 'Mở rộng' : 'Thu gọn';
      toggleBtn.setAttribute('aria-expanded', String(!inlineChatCollapsed));
    }

    const scopeEl = $('planner-inline-chat-scope');
    if (scopeEl) {
      const selectedDayObj = (activeDay && activeDay !== 'all' && activeDay !== 'overview')
        ? (plan.days || []).find(d => String(d.id) === String(activeDay))
        : null;
      const focusText = selectedDayObj ? `Đang xem Ngày ${selectedDayObj.day}` : `Toàn bộ ${plan.days?.length || 1} ngày`;
      scopeEl.textContent = `${focusText} · AI đọc trực tiếp phiên bản hiện tại (bao gồm chỉnh sửa chưa lưu).`;
    }

    const logEl = $('planner-inline-chat-log');
    if (logEl) {
      if (!inlineChatMessages.length) {
        logEl.replaceChildren(nav('p', 'Bạn có thể hỏi nhận xét lịch trình, xin gợi ý thêm điểm gần tuyến, hoặc nhờ AI chỉnh sửa (luôn hiện bản xem trước Trước/Sau trước khi áp dụng).', 'planner-inline-chat-empty'));
      } else {
        logEl.replaceChildren(...inlineChatMessages.map(msg => {
          const item = nav('div', null, `planner-chat-msg planner-chat-msg--${msg.role === 'user' ? 'user' : 'assistant'}`);
          item.append(nav('p', msg.content, 'planner-chat-msg-text'));
          if (msg.role === 'assistant' && Array.isArray(msg.places) && msg.places.length) {
            const cards = nav('div', null, 'planner-chat-places');
            const targetDayObj = (activeDay && activeDay !== 'all' && activeDay !== 'overview')
              ? (plan.days || []).find(d => String(d.id) === String(activeDay))
              : plan.days?.[0];
            const dayNum = targetDayObj?.day || 1;
            for (const p of msg.places.slice(0, 4)) {
              const card = nav('div', null, 'planner-chat-place-card');
              const info = nav('div');
              info.append(nav('strong', p.name || p.title || 'Địa điểm'));
              const meta = [p.destination_name || p.province, p.address].filter(Boolean).join(' · ');
              if (meta) info.append(nav('small', meta, 'planner-muted'));
              card.append(info, button(`+ Thêm vào Ngày ${dayNum}`, () => addChatCardToItineraryDay(p, targetDayObj?.id || plan.days?.[0]?.id), 'btn btn-secondary btn-sm'));
              cards.append(card);
            }
            item.append(cards);
          }
          return item;
        }));
        logEl.scrollTop = logEl.scrollHeight;
      }
    }

    const propEl = $('planner-inline-chat-proposal');
    if (propEl) {
      if (!inlineChatPending) {
        propEl.hidden = true;
        propEl.replaceChildren();
      } else {
        propEl.hidden = false;
        const head = nav('strong', 'Đề xuất chỉnh sửa lịch trình (Xem trước Trước / Sau):');
        const list = nav('ul', null, 'planner-inline-chat-diff');
        for (const diffLine of (inlineChatPending.diffLines || [])) {
          list.append(nav('li', diffLine));
        }
        if (!list.children.length) {
          list.append(nav('li', inlineChatPending.summary || 'AI đã chuẩn bị bản lịch trình cập nhật.'));
        }
        const actions = nav('div', null, 'planner-activity-actions');
        actions.append(
          button('Áp dụng', () => applyInlineProposal(), 'btn btn-primary btn-sm'),
          button('Bỏ qua', () => {
            inlineChatPending = null;
            renderInlineChat(shown(), canEdit());
            feedback('planner-inline-chat-status', 'Đã bỏ qua đề xuất chỉnh sửa.');
          }, 'btn btn-ghost btn-sm')
        );
        propEl.replaceChildren(head, list, actions);
      }
    }

    if ($('planner-inline-chat-send')) $('planner-inline-chat-send').disabled = inlineChatBusy;
    if ($('planner-inline-chat-input')) $('planner-inline-chat-input').disabled = inlineChatBusy;
  }

  function addChatCardToItineraryDay(place, dayId) {
    const plan = shown();
    if (!plan || !place) return;
    const targetDay = (plan.days || []).find(d => String(d.id) === String(dayId)) || plan.days?.[0];
    if (!targetDay) return;
    if (plan.manualSchedule) return openActivity(targetDay.id,null,{...place,fromAssistant:true});
    const coord = M.coordinates(place);
    const nextAct = {
      id: M.id(),
      title: place.name || place.title || 'Địa điểm mới',
      place: place.name || place.title || 'Địa điểm mới',
      placeId: place.place_id || place.placeId || place.id || null,
      place_id: place.place_id || place.placeId || place.id || null,
      address: place.address || place.specific_address || 'Chưa xác minh địa chỉ cụ thể',
      lat: coord?.lat ?? null,
      lng: coord?.lng ?? null,
      latitude: coord?.lat ?? null,
      longitude: coord?.lng ?? null,
      locationStatus: coord ? 'verified' : 'unverified',
      destination_name: place.destination_name || place.province || targetDay.destinations?.[0] || plan.destination || '',
      type: 'sightseeing',
      notes: place.reason || place.description || ''
    };
    const nextDays = plan.days.map(d => String(d.id) === String(targetDay.id)
      ? { ...d, activities: [...(d.activities || []), nextAct] }
      : d);
    selected = String(nextAct.id);
    if (mode === 'proposal') {
      pushUndo(plan);
      proposal = M.normalize({ ...plan, days: nextDays });
      render();
      saveVirtualDraft();
    } else {
      update({ ...current, days: nextDays });
    }
    status(`Đã thêm “${nextAct.title}” vào Ngày ${targetDay.day}.`);
  }

  function summarizeBeforeAfter(beforePlan, afterPlan, revisionMeta) {
    const lines = [];
    if (revisionMeta?.summary) lines.push(revisionMeta.summary);
    const beforeDays = Array.isArray(beforePlan?.days) ? beforePlan.days : [];
    const afterDays = Array.isArray(afterPlan?.days) ? afterPlan.days : [];
    const maxLen = Math.max(beforeDays.length, afterDays.length);
    for (let i = 0; i < maxLen; i++) {
      const bNames = (beforeDays[i]?.activities || []).map(a => a.title || a.place).filter(Boolean);
      const aNames = (afterDays[i]?.activities || []).map(a => a.title || a.place).filter(Boolean);
      if (bNames.join('|') !== aNames.join('|')) {
        lines.push(`Ngày ${i + 1} (Trước): ${bNames.slice(0, 5).join(' → ') || 'Trống'}`);
        lines.push(`Ngày ${i + 1} (Sau): ${aNames.slice(0, 5).join(' → ') || 'Trống'}`);
      }
    }
    return lines.slice(0, 8);
  }

  function applyInlineProposal() {
    const pending = inlineChatPending;
    const plan = shown();
    if (!pending?.draft || !plan) return;
    const merged = M.normalize({
      ...plan,
      ...pending.draft,
      ...(plan.manualSchedule ? {
        manualSchedule:true,startingLocation:plan.startingLocation,
        destinations:plan.destinations,destination:plan.destination,
        intraCityTransportMode:plan.intraCityTransportMode,
        startDate:plan.startDate,flexible:plan.flexible,
        days:M.manualDays(pending.draft.days,plan,name=>resolveCurrent34Province(name)?.name)
      } : {}),
      id: plan.id,
      version: plan.version,
      daysVersion: plan.daysVersion,
      status: plan.status,
      isOwner: plan.isOwner
    });
    inlineChatPending = null;
    if (mode === 'proposal') {
      pushUndo(plan);
      proposal = merged;
      render();
      saveVirtualDraft();
      feedback('planner-inline-chat-status', 'Đã áp dụng bản chỉnh sửa vào lịch trình đề xuất (có thể bấm “Hoàn tác”).');
      return;
    }
    if (plan.manualSchedule && activeDay==='overview') activeDay='all';
    update(merged);
    if (plan.manualSchedule) {
      setMobile('timeline');
      $('planner-days').scrollIntoView?.({block:'start',behavior:'instant'});
    }
    feedback('planner-inline-chat-status', 'Đã áp dụng bản chỉnh sửa. Nhấn “Lưu” để lưu lên tài khoản hoặc “Hoàn tác” để quay lại.');
  }

  async function submitInlineChat(event) {
    event?.preventDefault?.();
    if (inlineChatBusy) return;
    const plan = shown();
    const inputEl = $('planner-inline-chat-input');
    const text = inputEl?.value?.trim() || '';
    if (!plan || !text) return;

    const selectedDayObj = (activeDay && activeDay !== 'all' && activeDay !== 'overview')
      ? (plan.days || []).find(d => String(d.id) === String(activeDay))
      : null;

    // Ignore late replies (including errors) after cancelling or replacing this plan.
    const conversation = inlineChatMessages;
    inlineChatBusy = true;
    inlineChatMessages.push({ role: 'user', content: text });
    if (inputEl) inputEl.value = '';
    feedback('planner-inline-chat-status', 'AI đang đọc lịch trình hiện tại và xử lý…');
    renderInlineChat(plan, canEdit());

    try {
      const response = await API.request('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          role: 'planner',
          surface: 'planner_inline',
          tripId: activeTripId || undefined,
          activeDay: selectedDayObj?.day || undefined,
          draft: plan,
          history: inlineChatMessages.slice(-8).map(m => ({ role: m.role, content: m.content }))
        })
      });
      if (conversation !== inlineChatMessages) return;
      const data = response?.data || {};
      const replyText = data.reply || data.message || 'Tôi đã xử lý yêu cầu của bạn.';
      const places = Array.isArray(data.places) ? data.places : [];
      inlineChatMessages.push({ role: 'assistant', content: replyText, places });

      if (data.draft && Array.isArray(data.draft.days) && data.draft.days.length) {
        const diffLines = summarizeBeforeAfter(plan, data.draft, data.draft.revision || data.revision);
        inlineChatPending = {
          draft: data.draft,
          summary: data.draft.revision?.summary || replyText,
          diffLines
        };
        feedback('planner-inline-chat-status', 'Đã tạo bản xem trước chỉnh sửa — bấm “Áp dụng” để cập nhật lịch trình hoặc “Bỏ qua”.');
      } else {
        feedback('planner-inline-chat-status', '');
      }
    } catch (err) {
      if (conversation !== inlineChatMessages) return;
      if (inputEl && !inputEl.value) inputEl.value = text;
      inlineChatMessages.pop();
      feedback('planner-inline-chat-status', err?.message || 'AI tạm thời chưa phản hồi được. Lịch trình hiện tại vẫn được giữ nguyên.', true);
    } finally {
      if (conversation === inlineChatMessages) {
        inlineChatBusy = false;
        renderInlineChat(shown(), canEdit());
      }
    }
  }

  async function share(isPublic) {
    if (saving || (dirty && !await persist())) return;
    saving = true;
    renderSaveControls();
    status();
    try {
      const response = await API.trips.share(activeTripId, isPublic, current.version);
      current = {
        ...current, isPublic: response.isPublic ?? isPublic,
        version: response.data?.version ?? current.version, daysVersion: response.data?.daysVersion ?? current.daysVersion
      };
      if (dirty) keepWork();
      render();
    } catch (error) { fault = error; }
    finally { saving = false; renderSaveControls(); status(); }
  }

  async function loadTrip({ discard = false } = {}) {
    activeGenerationToken++;
    generationController?.abort();
    inlineEditorState = null;
    $('planner-create').hidden = true;
    $('planner-loading').hidden = false;
    feedback('planner-loading', 'Đang tải chuyến đi…');
    try {
      const { data } = await API.request('/trips/' + activeTripId);
      if (!data) throw new Error('Không tìm thấy chuyến đi.');
      savedStatus = data.status;
      undoStack = [];
      lastSavedSnapshot = clonePlanSnapshot(M.normalize(data));
      const pending = data.isOwner && !discard ? read(sessionStorage, pendingKey()) : null;
      current = M.normalize(pending?.plan || data);
      dirty = !!pending;
      fault = pending && pending.version !== data.version
        ? { code: 'TRIP_EDIT_CONFLICT', message: 'Chuyến trên tài khoản đã thay đổi. Bản chỉnh sửa của bạn vẫn ở đây.' } : null;
      if (discard) write(sessionStorage, pendingKey(), null);
      const viewer = url.searchParams.get('view') === '1' || !data.isOwner || data.status === 'completed';
      $('planner-loading').hidden = true;
      const detail = url.pathname === '/trip-detail.html' || url.pathname === '/trip-detail';
      if (detail) document.title = 'Chi tiết lịch trình · Travel Trip';
      workspace(viewer ? 'preview' : 'edit', viewer || detail || url.searchParams.get('day') === 'all' ? 'all' : 'overview');
      const addDay=current.manualSchedule && current.days[Number(url.searchParams.get('addDay'))-1];
      if (!viewer && addDay) {
        workspace('edit',String(addDay.id));
        openActivity(addDay.id,null,{destination_name:url.searchParams.get('province')});
        setUrl('id='+activeTripId);
      } else if (!viewer && url.searchParams.get('mode') === 'ai') openForm();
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
    const values = readForm(true, true);
    if (!values) return;
    activeGenerationToken++;
    generationController?.abort();
    if ($('planner-ai-loading')) $('planner-ai-loading').hidden = true;
    if ($('planner-ai-error-actions')) $('planner-ai-error-actions').hidden = true;
    if (current?.manualSchedule) {
      if ((dirty || !activeTripId) && !keepWork()) {
        feedback('planner-form-status','Không thể lưu nháp. Hãy quay lại lịch trình và lưu trước.',true);
        return;
      }
      activeTripId=null;
      creating=null;
      dirty=false;
      fault=null;
      savedStatus=null;
      lastSavedSnapshot=null;
      requestId=M.id();
      localRevision=0;
      undoStack=[];
      resetInlineChat();
    } else if (current) { workspace('edit'); return; }
    current = M.normalize({ ...values, manualSchedule:true,isOwner: true });
    const incoming=queuedPlace;
    queuedPlace = null;
    setUrl('local=' + encodeURIComponent(requestId));
    const kept = keepWork();
    workspace('edit', String(current.days[0].id));
    if (incoming) openActivity((current.days[incoming.day-1] || current.days[0]).id,null,incoming.place);
    if (!kept) status('Trình duyệt chưa lưu được bản nháp trên thiết bị. Hãy lưu trước khi đóng trang.');
  }

  const AI_LOADING_TIPS = [
    'Mẹo hay: Kết hợp danh thắng nổi bật với làng nghề truyền thống giúp hành trình giàu bản sắc hơn.',
    'Mẹo hay: Bạn có thể đổi phương tiện ngay trên bản đồ để kiểm tra thời gian di chuyển cho từng chặng.',
    'Mẹo hay: Hệ thống tự động tránh xếp hai bữa chính sát giờ nhau hoặc lặp lại điểm tham quan giữa các ngày.',
    'Mẹo hay: Khám phá văn hóa địa phương tại chính điểm xuất phát trước khi rời đi giúp ngày đầu nhẹ nhàng và đáng nhớ.'
  ];

  function showAiLoading(values) {
    const overlay = $('ai-loading-overlay');
    if (!overlay) return;
    if (typeof clearInterval === 'function') {
      clearInterval(aiTipTimer);
    }
    const stops = [values?.startingLocation, ...((values?.destinations || []).map(d => d?.name))].filter(Boolean);
    const deduped = stops.filter((name, i) => i === 0 || stripProvincePrefix(name) !== stripProvincePrefix(stops[i - 1]));
    if ($('ai-loading-route')) {
      $('ai-loading-route').textContent = deduped.length
        ? `${deduped.join(' → ')} · ${values?.duration || 3} ngày (${values?.transport || 'Ô tô'})`
        : '';
    }
    const modeIcon = $('ai-loading-mode-icon');
    if (modeIcon) modeIcon.className = TRANSPORT_ICON_BY_MODE[values?.transportMode || 'car'] || 'fa-solid fa-compass';

    let tipIdx = 0;
    if ($('ai-loading-tip')) $('ai-loading-tip').textContent = AI_LOADING_TIPS[0];
    overlay.hidden = false;
    overlay.removeAttribute?.('hidden');
    if (typeof setInterval === 'function') {
      aiTipTimer = setInterval(() => {
        tipIdx = (tipIdx + 1) % AI_LOADING_TIPS.length;
        if ($('ai-loading-tip')) $('ai-loading-tip').textContent = AI_LOADING_TIPS[tipIdx];
      }, 3800);
    }
  }

  function hideAiLoading() {
    if (typeof clearInterval === 'function') {
      clearInterval(aiTipTimer);
    }
    aiTipTimer = null;
    const overlay = $('ai-loading-overlay');
    if (overlay) {
      overlay.hidden = true;
      overlay.setAttribute?.('hidden', '');
    }
  }

  async function generate(event) {
    event?.preventDefault?.();
    if (generating) return;
    const values = readForm(true);
    if (!values) return;
    if (values.duration > 14) {
      feedback('planner-form-status', 'AI hỗ trợ tối đa 14 ngày. Bạn có thể tự tạo và chỉnh sửa chuyến dài hơn.', true);
      $(values.flexible ? 'trip-duration' : 'end-date').focus();
      return;
    }
    generating = true;
    const token = ++activeGenerationToken;
    generationController = new AbortController();
    const { signal } = generationController;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      generationController?.abort();
    }, 125_000);
    const fingerprint = JSON.stringify({
      ...values, coverImage: undefined, destinationId: undefined,
      destinations: values.destinations.map(stop => ({ name: stop.name, scopeMode: stop.scopeMode, formerCodes: stop.formerCodes }))
    });
    if (!retryGeneration?.input || retryGeneration.fingerprint !== fingerprint) {
      retryGeneration = { fingerprint, input: { ...values, requestId: M.id() } };
    }
    if ($('planner-scope-conflict')) {
      $('planner-scope-conflict').hidden = true;
      $('planner-scope-conflict').replaceChildren();
    }
    if ($('planner-ai-error-actions')) $('planner-ai-error-actions').hidden = true;
    if ($('planner-ai-loading')) $('planner-ai-loading').hidden = false;
    rememberForm();
    feedback('planner-form-status', 'Đang lập lịch trình cho chuyến đi của bạn…');
    $('generate-ai-btn').disabled = true;
    if ($('manual-create-btn')) $('manual-create-btn').disabled = true;
    showAiLoading(values);
    try {
      const response = await API.trips.generateItinerary(retryGeneration.input, { signal });
      if (signal.aborted || token !== activeGenerationToken) return;
      if (!response.data || !Array.isArray(response.data.days) || response.data.days.length !== values.duration) {
        throw new Error('Đề xuất chưa có đủ số ngày yêu cầu. Hãy thử lại.');
      }
      proposal = M.normalize({
        ...values,
        ...response.data,
        isAiGenerated: true,
        transportMode: response.data.transportMode || values.transportMode,
        transport: response.data.transport || values.transport,
        legTransports: response.data.legTransports || values.legTransports || [],
        intraCityTransportMode: response.data.intraCityTransportMode || values.intraCityTransportMode || 'car',
        generatedTitle: response.data.generatedTitle ?? response.data.title ?? values.generatedTitle
      });
      if (queuedPlace) proposal = M.normalize({ ...proposal, days: window.TravelItinerary.withPlace(proposal.days, queuedPlace.place, queuedPlace.day) });
      syncMapTransportSelect(proposal.intraCityTransportMode || values.intraCityTransportMode || 'car');
      lastSyncedPlanRef = proposal;
      resetInlineChat();
      undoStack = [];
      retryGeneration = null;
      rememberForm();
      workspace('proposal', 'all');
      $('planner-title').focus();
    } catch (error) {
      if (token !== activeGenerationToken) return;
      if (!signal.aborted || timedOut) {
        const friendlyMsg = timedOut
          ? 'Yêu cầu tạo lịch trình vượt quá thời gian chờ. Thông tin bạn nhập vẫn được giữ nguyên — hãy bấm “Thử lại”.'
          : (error instanceof TypeError
            ? 'Mất kết nối mạng khi tạo lịch trình. Thông tin bạn nhập vẫn được giữ nguyên — kiểm tra mạng rồi bấm “Thử lại”.'
            : (error.message || 'Chưa tạo được đề xuất. Thông tin bạn nhập vẫn được giữ nguyên — hãy thử lại.'));
        feedback('planner-form-status', friendlyMsg, true);
        if ($('planner-ai-error-actions')) $('planner-ai-error-actions').hidden = false;
        const conflictBox = $('planner-scope-conflict');
        const options = error?.data?.details?.options || error?.details?.options;
        if (conflictBox && Array.isArray(options) && options.length) {
          const actionsWrap = nav('div', null, 'planner-scope-conflict-actions');
          for (const opt of options) {
            actionsWrap.append(button(opt.label, () => {
              const firstWrap = primaryStop;
              if (opt.action === 'remove_must_visit' && opt.value) {
                const currentList = getMustVisitValues();
                const filtered = currentList.filter(s => nameKey(s) !== nameKey(opt.value));
                setMustVisitRows(filtered);
              } else if (opt.action === 'expand_scope' && opt.addFormerCode && firstWrap?._scopeState) {
                const codes = new Set([...(firstWrap._scopeState.formerCodes || []), String(opt.addFormerCode).padStart(2, '0')]);
                firstWrap._scopeState.formerCodes = [...codes];
                firstWrap._scopeState.scopeMode = 'subset';
                firstWrap._scopeState.userTouched = true;
                renderScopeBox(firstWrap);
              } else if (opt.action === 'expand_all' && firstWrap?._scopeState) {
                firstWrap._scopeState.formerCodes = [];
                firstWrap._scopeState.scopeMode = 'all';
                firstWrap._scopeState.userTouched = true;
                renderScopeBox(firstWrap);
              } else if (opt.action === 'manual') {
                conflictBox.hidden = true;
                startManual();
                return;
              }
              conflictBox.hidden = true;
              conflictBox.replaceChildren();
              retryGeneration = null;
              rememberForm();
              feedback('planner-form-status', 'Đã cập nhật phạm vi. Nhấn “Nhờ AI gợi ý” để tiếp tục.');
            }, 'btn btn-secondary btn-sm'));
          }
          conflictBox.replaceChildren(nav('strong', 'Xung đột phạm vi khu vực — chọn cách xử lý:'), actionsWrap);
          conflictBox.hidden = false;
        }
      }
    }
    finally {
      clearTimeout(timeoutId);
      hideAiLoading();
      if (token === activeGenerationToken) {
        generating = false;
        generationController = null;
        if ($('planner-ai-loading')) $('planner-ai-loading').hidden = true;
        $('generate-ai-btn').disabled = false;
        if ($('manual-create-btn')) $('manual-create-btn').disabled = false;
      }
    }
  }

  function acceptProposal() {
    if (!proposal || mode !== 'proposal') return;
    const accepted = proposal;
    if (current?.manualSchedule) {
      lastSavedSnapshot=null;
      // Keep the manual draft and its server version separate from the AI proposal.
      if ((dirty || !activeTripId) && !keepWork()) return status('Chưa lưu được bản nháp thủ công.');
      activeTripId=null;
      creating=null;
      current=null;
      savedStatus=null;
      requestId=M.id();
      localRevision=0;
    }
    proposal = null;
    queuedPlace = null;
    undoStack = [];
    inlineChatPending = null;
    if (current) {
      const { version, daysVersion, status: curStatus, isPublic, expenses, id, isOwner } = current;
      current = { ...accepted, version, daysVersion, status: curStatus || 'planning', isPublic, expenses, id, isOwner };
      dirty = !!activeTripId;
    } else {
      current = { ...accepted, status: 'planning', isOwner: true };
      setUrl('local=' + encodeURIComponent(requestId));
    }
    const kept = keepWork();
    workspace('edit', 'all');
    if (API.auth.getToken()) void persist();
    else if (!kept) status('Trình duyệt chưa lưu được bản nháp trên thiết bị.');
  }

  function applyTripDescription(notes) {
    const values = window.tripRequest(notes);
    const draft = readForm();
    fillForm({ ...draft, ...values, notes });
    rememberForm();
    const picked = Object.keys(values).length > 0;
    feedback('planner-form-status', picked
      ? 'Kiểm tra thông tin đã điền và bổ sung các mục còn thiếu trước khi tạo lịch trình.'
      : 'Mô tả sẽ được gửi cùng yêu cầu. Bạn hãy chọn thêm nơi xuất phát, điểm đến và thời gian.');
  }

  $('planner-prefill')?.addEventListener('click', () => applyTripDescription($('planner-custom-notes').value.trim()));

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
    let notes;
    try { notes = sessionStorage.getItem('traveltrip:planner-prompt')?.trim().slice(0, 500); } catch {}
    if (notes && window.tripRequest && !url.searchParams.has('draft') && !url.searchParams.has('destination')) {
      fillForm({ startingLocation: remembered?.form?.startingLocation });
      applyTripDescription(notes);
      sessionStorage.removeItem('traveltrip:planner-prompt');
      localDrafts();
      return;
    }
    const quick = read(sessionStorage, 'travelmate_quick_draft');
    const incoming = url.searchParams.get('draft') === 'assistant'
      ? read(sessionStorage, 'travel-trip:planner-handoff') : null;
    const prefill = incoming?.scope === scope ? incoming.formPrefill : null;
    const rawDest = url.searchParams.get('destination') || quick?.destination || prefill?.destination || incoming?.place?.province || incoming?.place?.name;
    const mappedAdmin = rawDest ? resolveAdminUnitClient(rawDest) : null;
    const destination = mappedAdmin?.unit?.name || rawDest;
    const formerCodesParam = url.searchParams.get('formerCodes') || url.searchParams.get('former_codes') || '';
    const parsedUrlFormerCodes = formerCodesParam
      ? formerCodesParam.split(',').map(s => s.trim()).filter(Boolean)
      : (prefill?.formerCodes?.length ? prefill.formerCodes : (mappedAdmin?.former?.code ? [mappedAdmin.former.code] : []));
    if (!destination && !incoming && !quick && !url.searchParams.has('new')) {
      const virtualDraft = read(sessionStorage, virtualDraftKey) || read(localStorage, virtualDraftKey);
      const isFreshVirtual = virtualDraft && (!virtualDraft.updatedAt || (Date.now() - Number(virtualDraft.updatedAt)) < 7 * 86400000);
      if (isFreshVirtual && virtualDraft.mode === 'proposal' && Array.isArray(virtualDraft.proposal?.days) && virtualDraft.proposal.days.length) {
        fillForm(virtualDraft.form || virtualDraft.proposal);
        proposal = M.normalize(virtualDraft.proposal);
        requestId = virtualDraft.requestId || requestId;
        workspace('proposal', virtualDraft.activeDay || 'all');
        localDrafts();
        return;
      }
      if (isFreshVirtual && virtualDraft.mode === 'edit' && Array.isArray(virtualDraft.current?.days) && virtualDraft.current.days.length) {
        fillForm(virtualDraft.form || virtualDraft.current);
        current = M.normalize(virtualDraft.current);
        requestId = virtualDraft.requestId || requestId;
        setUrl('local=' + encodeURIComponent(requestId));
        workspace('edit', virtualDraft.activeDay || 'all');
        localDrafts();
        return;
      }
    }
    retryGeneration = remembered?.retryGeneration ?? null;
    fillForm({
      ...(remembered?.form || legacy?.form),
      ...quick,
      ...(prefill ? {
        startingLocation: prefill.startingLocation || (remembered?.form?.startingLocation || ''),
        startDate: prefill.startDate || null,
        endDate: prefill.endDate || null,
        duration: prefill.duration || 3,
        flexible: !prefill.startDate,
        participants: prefill.participants || 2,
        travelStyles: prefill.travelStyles || (prefill.travelStyle ? [prefill.travelStyle] : undefined),
        interests: prefill.interests || [],
        budgetTier: prefill.budgetTier || 'Vừa phải',
        notes: prefill.notes || '',
        mustVisit: prefill.mustVisit || (mappedAdmin?.former?.name ? [mappedAdmin.former.name] : [])
      } : {}),
      ...(destination ? {
        destination,
        destinations: [{
          name: destination,
          scopeMode: parsedUrlFormerCodes.length ? 'subset' : undefined,
          formerCodes: parsedUrlFormerCodes
        }]
      } : {})
    });
    if (prefill) {
      if ($('planner-options') && (prefill.travelStyles?.length || prefill.interests?.length || prefill.mustVisit?.length)) {
        $('planner-options').open = true;
      }
      feedback('planner-form-status', `Đã điền sẵn ngữ cảnh từ trợ lý (${rawDest || destination}${prefill.duration ? ` · ${prefill.duration} ngày` : ''}). Bạn có thể bổ sung nơi xuất phát rồi bấm “Nhờ AI gợi ý”.`);
    }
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

  attachLocationAutocomplete($('start-location'), $('start-location-suggestions'), {
    onSelect: () => rememberForm(),
    onInput: () => rememberForm(),
    onChange: () => rememberForm()
  });
  attachLocationAutocomplete($('primary-destination'), $('primary-destination-suggestions'), {
    onSelect: (item) => {
      if (item?.matchedFormer?.code) {
        primaryStop._scopeState = {
          scopeMode: 'subset',
          formerCodes: [String(item.matchedFormer.code).padStart(2, '0')],
          unitId: item.destinationId || null,
          userTouched: true
        };
      } else {
        primaryStop._scopeState.userTouched = false;
      }
      renderScopeBox(primaryStop);
      rememberForm();
    },
    onInput: () => {
      primaryStop._scopeState.userTouched = false;
      renderScopeBox(primaryStop);
      rememberForm();
    },
    onChange: () => {
      renderScopeBox(primaryStop);
      rememberForm();
    }
  });
  $('add-destination').addEventListener('click', () => { addDestination().focus(); rememberForm(); });
  form.addEventListener('input', event => { event.target.setCustomValidity?.(''); rememberForm(); });
  form.addEventListener('change', rememberForm);
  form.addEventListener('submit', generate);
  $('manual-back')?.addEventListener('click',async()=>{
    if ((dirty || !activeTripId) && !keepWork() &&
        !await window.appConfirm('Không thể lưu nháp trên thiết bị. Vẫn quay lại?')) return;
    openForm();
    $('start-location').focus();
  });
  $('manual-transport-summary')?.addEventListener('click',()=>{
    $('planner-options').open=true;
    $('trip-intracity-transport-group').querySelector('button[aria-pressed="true"]')?.focus();
  });
  $('manual-create-btn').addEventListener('click', startManual);
  $('planner-return').addEventListener('click', () => workspace(current?.isOwner===false || current?.status==='completed' ? 'preview' : 'edit'));
  $('trip-style-group')?.addEventListener('click', event => {
    const btn = event.target?.closest?.('button') || (event.target?.tagName === 'BUTTON' ? event.target : null);
    if (!btn) return;
    const nextPressed = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(nextPressed));
    const styles = getSelectedTravelStyles();
    if ($('trip-style')) $('trip-style').value = styles.length ? styles.join(', ') : 'Tiêu chuẩn';
    updateStyleEffectNote(styles);
    rememberForm();
  });
  if ($('must-visit-rows')?.children?.[0]) wireExperienceRow($('must-visit-rows').children[0]);
  $('add-must-visit-btn')?.addEventListener('click', () => {
    const field = addExperienceRow('');
    field?.focus?.();
    rememberForm();
  });
  $('leg-transports-list')?.addEventListener('click', event => {
    const btn = event.target?.closest?.('.planner-leg-mode-btn') || null;
    if (!btn) return;
    const key = btn.dataset?.legKey;
    const modeKey = normalizeTransportKey(btn.dataset?.legMode || 'car');
    if (!key) return;
    legTransportSelections.set(key, modeKey);
    renderLegTransports();
    rememberForm();
  });
  $('trip-intracity-transport-group')?.addEventListener('click', event => {
    const btn = event.target?.closest?.('button') || (event.target?.tagName === 'BUTTON' ? event.target : null);
    if (!btn) return;
    const nextIntra = setIntraCityTransportOption(btn.dataset?.intracity || 'car');
    syncMapTransportSelect(nextIntra);
    rememberForm();
  });
  $('day-allocation-rebalance-btn')?.addEventListener('click', () => {
    dayAllocationsManual = false;
    primaryStop._allocatedDays = null;
    for (const w of [...($('destination-fields')?.children || [])]) w._allocatedDays = null;
    rememberForm();
  });
  $('day-allocation-sync-end-btn')?.addEventListener('click', () => {
    const startVal = $('start-date')?.value || '';
    if (!startVal) return;
    const destWraps = [primaryStop, ...($('destination-fields')?.children || [])];
    const sumAllocated = destWraps.reduce((s, w) => s + Math.max(1, Number(w._allocatedDays) || 1), 0);
    const nextEnd = M.dateOffset(startVal, sumAllocated - 1);
    if (nextEnd && $('end-date')) {
      $('end-date').value = nextEnd;
      $('end-date').setCustomValidity?.('');
      rememberForm();
    }
  });
  $('planner-route-optimize-btn')?.addEventListener('click', () => {
    if (!Array.isArray(pendingRouteSuggestion) || pendingRouteSuggestion.length < 2) return;
    const orderedStops = pendingRouteSuggestion.map(item => ({
      name: item.value,
      days: item.wrap?._allocatedDays ?? null,
      scopeMode: item.scopeState?.scopeMode || 'all',
      formerCodes: [...(item.scopeState?.formerCodes || [])],
      id: item.scopeState?.unitId || null
    }));
    const first = orderedStops[0];
    if ($('primary-destination')) $('primary-destination').value = first.name;
    primaryStop._allocatedDays = first.days ?? null;
    primaryStop._scopeState = {
      scopeMode: first.scopeMode,
      formerCodes: first.formerCodes,
      unitId: first.id,
      userTouched: first.scopeMode === 'subset'
    };
    renderScopeBox(primaryStop);
    $('destination-fields').replaceChildren();
    orderedStops.slice(1).forEach(addDestination);
    refreshDestinationLabels();
    rememberForm();
    feedback('planner-form-status', 'Đã sắp xếp lộ trình theo thứ tự tối ưu.');
  });
  $('ai-loading-cancel')?.addEventListener('click', () => {
    generationController?.abort();
    hideAiLoading();
    feedback('planner-form-status', 'Đã hủy tạo lịch trình AI.');
  });
  $('planner-create')?.addEventListener?.('click', event => {
    const target = event.target?.closest?.('.btn, .planner-style-card, .planner-leg-mode-btn, .planner-transport-card, .planner-scope-chip');
    if (!target || target.disabled) return;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = target.getBoundingClientRect?.();
    if (!rect || !rect.width || !rect.height) return;
    const ripple = document.createElement('span');
    ripple.className = 'planner-click-ripple';
    const size = Math.max(rect.width, rect.height) * 1.4;
    const x = (event.clientX ? event.clientX - rect.left : rect.width / 2) - size / 2;
    const y = (event.clientY ? event.clientY - rect.top : rect.height / 2) - size / 2;
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    target.append(ripple);
    setTimeout(() => ripple.remove?.(), 550);
  });
  $('planner-map-tab').addEventListener('click', () => setMobile('map'));
  $('planner-timeline-tab').addEventListener('click', () => setMobile('timeline'));
  $('planner-preview-toggle').addEventListener('click', () => workspace(mode === 'preview' ? 'edit' : 'preview', mode === 'preview' ? activeDay : 'all'));
  $('planner-back').addEventListener('click', () => {
    proposal = null;
    resetInlineChat();
    undoStack = [];
    clearVirtualDraft();
    mode = 'create';
    $('planner-workspace').hidden = true;
    $('planner-create').hidden = false;
    feedback('planner-form-status', '');
  });
  window.addEventListener?.('pagehide', () => {
    saveVirtualDraft();
  });
  window.addEventListener?.('beforeunload', () => {
    saveVirtualDraft();
  });
  $('planner-apply').addEventListener('click', acceptProposal);
  $('planner-save').addEventListener('click', () => persist());
  $('planner-undo')?.addEventListener('click', () => undoLastEdit());
  $('planner-discard-unsaved')?.addEventListener('click', () => { void discardUnsavedChanges(); });
  $('planner-start-trip')?.addEventListener('click', () => { void startTrip(); });
  $('planner-complete').addEventListener('click', () => { void completeTrip(); });
  $('planner-share-community')?.addEventListener('click', () => openShareCommunityModal(shown()));
  $('planner-inline-chat-form')?.addEventListener('submit', submitInlineChat);
  $('planner-inline-chat-toggle')?.addEventListener('click', () => {
    inlineChatCollapsed = !inlineChatCollapsed;
    renderInlineChat(shown(), canEdit());
  });
  $('planner-inline-chat-chips')?.addEventListener('click', event => {
    const chip = event.target?.closest?.('.planner-chat-chip');
    const promptText = chip?.dataset?.prompt;
    if (!promptText || inlineChatBusy) return;
    if ($('planner-inline-chat-input')) $('planner-inline-chat-input').value = promptText;
    void submitInlineChat();
  });
  $('planner-load-remote').addEventListener('click', async () => {
    if (await window.appConfirm('Bỏ thay đổi trong tab này và tải lịch trình đã lưu?', { title: 'Tải lại lịch trình', confirmText: 'Tải lại' })) void loadTrip({ discard: true });
  });
  $('activity-type').addEventListener('change',()=>{
    if (!activityEditor || current?.manualSchedule) return;
    setPlace(null,false);
    searchPlaces(true);
  });
  $('activity-place-search').addEventListener('input', () => searchPlaces(false));
  $('activity-place-search').addEventListener('focus', () => searchPlaces(true));
  $('activity-province-select')?.addEventListener('change', () => {
    if (current?.manualSchedule) return manualEditor.clear();
    syncActivityModeUI();
    searchPlaces(true);
  });
  $('activity-mode-catalog')?.addEventListener('click', () => {
    if (!activityEditor) return;
    activityEditor.mode = 'catalog';
    feedback('activity-feedback', '');
    syncActivityModeUI();
    $('activity-place-search')?.focus();
  });
  $('activity-mode-freeform')?.addEventListener('click', () => {
    if (!activityEditor) return;
    activityEditor.mode = 'freeform';
    feedback('activity-feedback', '');
    syncActivityModeUI();
    $('activity-name')?.focus();
  });
  $('activity-custom-title-toggle')?.addEventListener('change', () => {
    syncActivityModeUI();
    if ($('activity-custom-title-toggle').checked) $('activity-name')?.focus();
  });
  $('activity-clear-place').addEventListener('click', () => {
    if (current?.manualSchedule) return manualEditor.clear();
    setPlace(null, false);
    $('activity-place-search').value = '';
    $('activity-address').value = '';
    $('activity-place-search')?.focus();
  });
  $('activity-image')?.addEventListener('change', handleActivityImageChange);
  $('activity-change-image')?.addEventListener('click', () => $('activity-image')?.click?.());
  $('activity-remove-image-btn')?.addEventListener('click', () => {
    if (!activityEditor) return;
    activityEditor.photoState.removed = true;
    activityEditor.photoState.uploading = false;
    activityEditor.photoState.previewUrl = null;
    activityEditor.photoState.pendingDataUrl = null;
    activityEditor.photoState.uploadedUrl = null;
    activityEditor.photoState.uploadError = '';
    if ($('activity-image')) $('activity-image').value = '';
    syncPhotoPreviewUI();
  });
  $('activity-retry-upload')?.addEventListener('click', () => { void uploadPendingActivityImage(); });
  $('planner-transport-mode')?.addEventListener('change', (e) => {
    transportMode = normalizeTransportKey(e.target.value || 'car');
    ++optimizationVersion;
    const plan = shown();
    if (plan) {
      if (['car','motorbike','foot','bike'].includes(transportMode) && (canEdit() || mode === 'proposal')) {
        setIntraCityTransportOption(transportMode);
        const next = { ...plan, intraCityTransportMode: transportMode };
        if (mode === 'proposal') {
          pushUndo(plan);
          proposal = next;
          render();
          saveVirtualDraft();
        } else {
          update(next);
        }
        return;
      }
      lastSyncedPlanRef = plan;
      const filtered = activeDay === 'overview' ? 'all' : activeDay;
      const activeLegTransports = plan.legTransports || plan.settings?.legTransports || [];
      map?.update(plan.days, filtered, transportMode, { legTransports: activeLegTransports, manual:plan.manualSchedule ? manualEditor : null });
    }
  });
  $('planner-map-fit-btn')?.addEventListener('click', () => {
    map?.fitAll?.();
  });
  $('activity-unknown-end').addEventListener('change', () => {
    $('activity-end').disabled = $('activity-unknown-end').checked;
    $('activity-end').setCustomValidity('');
  });
  for (const id of ['activity-start', 'activity-end']) $(id).addEventListener('input', () => {
    $('activity-start')?.setCustomValidity?.('');
    $('activity-end')?.setCustomValidity?.('');
  });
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

  $('planner-retry-ai-btn')?.addEventListener('click', () => { void generate(); });
  $('planner-cancel-ai-btn')?.addEventListener('click', () => {
    if (!generating) return;
    activeGenerationToken++;
    generationController?.abort();
    generating = false;
    generationController = null;
    if ($('planner-ai-loading')) $('planner-ai-loading').hidden = true;
    if ($('planner-ai-error-actions')) $('planner-ai-error-actions').hidden = true;
    $('generate-ai-btn').disabled = false;
    if ($('manual-create-btn')) $('manual-create-btn').disabled = false;
    feedback('planner-form-status', 'Đã hủy yêu cầu tạo lịch trình. Thông tin bạn nhập vẫn được giữ nguyên.');
  });

  const hooks = {
    dayCount: () => current?.days.length || proposal?.days.length || 1,
    getDraft: () => canEdit() ? current : null,
    getActivePlan: () => shown(),
    getContext: () => {
      const activePlan = shown();
      if (!activePlan) return {};
      return {
        tripId: activePlan.isOwner === false ? undefined : activeTripId,
        destination: activePlan.destination,
        destinationId: activePlan.destinationId,
        formerCodes: activePlan.formerCodes || activePlan.destinations?.[0]?.formerCodes || [],
        scopeMode: activePlan.scopeMode || activePlan.destinations?.[0]?.scopeMode || 'all',
        startDate: activePlan.startDate,
        endDate: activePlan.endDate
      };
    },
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
    if (!current && !proposal && $('planner-scene')) formDisplay();
  }).catch(() => { });
  API.request('/destinations/tourism-types').then(({ data }) => {
    renderTourismInterests(Array.isArray(data) ? data : []);
  }).catch(() => {
    renderTourismInterests([]);
  });
});
