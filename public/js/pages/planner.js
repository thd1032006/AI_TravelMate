/**
 * AI TravelMate - AI Trip Planner Multi-Step Form Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  let currentStep = 1;
  const totalSteps = 3; // Simplified to 3 steps

  // Elements
  const form = document.getElementById('trip-planner-form');
  const prevBtn = document.getElementById('prev-step-btn');
  const nextBtn = document.getElementById('next-step-btn');
  const generateAiBtn = document.getElementById('generate-ai-btn');
  const progressFill = document.getElementById('stepper-progress-fill');
  const stepItems = document.querySelectorAll('.step-item');
  const stepContents = document.querySelectorAll('.step-content');
  const overlay = document.getElementById('ai-loading-overlay');

  // Input elements
  const tripNameInput = document.getElementById('trip-name');
  const startLocInput = document.getElementById('start-location');
  const destInput = document.getElementById('destination');
  const startDateInput = document.getElementById('start-date');
  const endDateInput = document.getElementById('end-date');
  const travelersInput = document.getElementById('travelers-count');
  const budgetInput = document.getElementById('budget-total');
  const transportSelect = document.getElementById('trip-transport');
  const mustVisitInput = document.getElementById('must-visit');
  const avoidInput = document.getElementById('avoid-constraints');
  const notesInput = document.getElementById('additional-notes');

  // Summary Elements
  const sumDest = document.getElementById('sum-dest');
  const sumDuration = document.getElementById('sum-duration');
  const sumDates = document.getElementById('sum-dates');
  const sumTravelers = document.getElementById('sum-travelers');
  const sumBudget = document.getElementById('sum-budget');
  const sumPace = document.getElementById('sum-pace');
  const sumInterestsChips = document.getElementById('sum-interests-chips');

  // 1. Setup Default Dates
  const today = new Date();
  const dStart = new Date(today);
  dStart.setDate(today.getDate() + 7);
  const dEnd = new Date(dStart);
  dEnd.setDate(dStart.getDate() + 3);

  startDateInput.min = today.toISOString().split('T')[0];
  startDateInput.value = dStart.toISOString().split('T')[0];
  endDateInput.min = startDateInput.value;
  endDateInput.value = dEnd.toISOString().split('T')[0];

  // 2. Hydrate from Home quick draft or URL query param
  let incomingMode = 'ai'; // 'ai' hoặc 'manual'
  const quickDraft = sessionStorage.getItem('travelmate_quick_draft');
  if (quickDraft) {
    try {
      const data = JSON.parse(quickDraft);
      if (data.mode) incomingMode = data.mode;
      if (data.destination) {
        destInput.value = data.destination;
        tripNameInput.value = `Chuyến đi ${data.destination}`;
      }
      if (data.startDate) startDateInput.value = data.startDate;
      if (data.endDate) endDateInput.value = data.endDate;
      if (data.travelers) travelersInput.value = data.travelers;
      if (data.budget) budgetInput.value = data.budget;
      sessionStorage.removeItem('travelmate_quick_draft');
    } catch (e) {
      console.warn('Could not parse quick draft', e);
    }
  }

  // Check URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  const qMode = urlParams.get('mode');
  if (qMode) incomingMode = qMode;
  const qDest = urlParams.get('destination');
  if (qDest) {
    destInput.value = decodeURIComponent(qDest);
    tripNameInput.value = `Khám phá ${decodeURIComponent(qDest)}`;
  }

  // Autocomplete cho Destination trong Planner
  const plannerDropdown = document.getElementById('planner-dest-dropdown');
  const destinationsList = window.VIETNAM_DESTINATIONS || [];

  function removeVietnameseTones(str) {
    if (!str) return '';
    str = str.toLowerCase();
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
    str = str.replace(/đ/g, 'd');
    str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, '');
    str = str.replace(/\u02C6|\u0306|\u031B/g, '');
    return str.trim();
  }

  function renderPlannerSuggestions(query) {
    if (!plannerDropdown) return;
    const cleanQuery = removeVietnameseTones(query);
    let matches = [];
    if (!cleanQuery) {
      matches = destinationsList.filter(d => d.hot).slice(0, 6);
    } else {
      matches = destinationsList.filter(d => {
        return removeVietnameseTones(d.name).includes(cleanQuery) || removeVietnameseTones(d.province).includes(cleanQuery);
      }).slice(0, 6);
    }

    if (matches.length === 0) {
      plannerDropdown.style.display = 'none';
      return;
    }

    plannerDropdown.innerHTML = matches.map(item => `
      <div class="autocomplete-item" data-name="${item.name}" style="padding:10px 14px;cursor:pointer;display:flex;align-items:center;gap:10px;">
        <span style="font-size:18px;">${item.icon || '📍'}</span>
        <div>
          <strong style="color:#0f172a;font-size:13.5px;">${item.name}</strong>
          <span style="font-size:11.5px;color:#64748b;display:block;">${item.province ? item.province + ' • ' : ''}${item.region || 'Việt Nam'}</span>
        </div>
      </div>
    `).join('');
    plannerDropdown.style.display = 'block';

    plannerDropdown.querySelectorAll('.autocomplete-item').forEach(el => {
      el.addEventListener('click', () => {
        destInput.value = el.dataset.name;
        if (!tripNameInput.value || tripNameInput.value.includes('Khám phá') || tripNameInput.value.includes('Chuyến đi')) {
          tripNameInput.value = `Khám phá ${el.dataset.name}`;
        }
        plannerDropdown.style.display = 'none';
        updateSummary();
      });
    });
  }

  if (destInput && plannerDropdown) {
    destInput.addEventListener('focus', () => renderPlannerSuggestions(destInput.value));
    destInput.addEventListener('input', () => renderPlannerSuggestions(destInput.value));
    document.addEventListener('click', (e) => {
      if (!destInput.contains(e.target) && !plannerDropdown.contains(e.target)) {
        plannerDropdown.style.display = 'none';
      }
    });
  }

  // ── Autocomplete cho Điểm khởi hành (Start Location) ──
  const startDropdown = document.getElementById('planner-start-dropdown');
  const departureList = [
    { name: 'Hà Nội', province: 'Hà Nội', region: 'Miền Bắc', icon: '🏛️', hot: true },
    { name: 'TP. Hồ Chí Minh', province: 'TP. Hồ Chí Minh', region: 'Miền Nam', icon: '🏙️', hot: true },
    { name: 'Đà Nẵng', province: 'Đà Nẵng', region: 'Miền Trung', icon: '🌉', hot: true },
    { name: 'Hải Phòng', province: 'Hải Phòng', region: 'Miền Bắc', icon: '⚓', hot: true },
    { name: 'Cần Thơ', province: 'Cần Thơ', region: 'Tây Nam Bộ', icon: '🚤', hot: true },
    { name: 'Nha Trang', province: 'Khánh Hòa', region: 'Nam Trung Bộ', icon: '🌊', hot: true },
    { name: 'Huế', province: 'Thừa Thiên Huế', region: 'Miền Trung', icon: '👑', hot: true },
    { name: 'Vũng Tàu', province: 'Bà Rịa - Vũng Tàu', region: 'Đông Nam Bộ', icon: '🏖️', hot: true },
    { name: 'Quy Nhơn', province: 'Bình Định', region: 'Nam Trung Bộ', icon: '🏝️', hot: true },
    { name: 'Quảng Ninh', province: 'Quảng Ninh', region: 'Đông Bắc', icon: '⛵', hot: true },
    { name: 'Đà Lạt', province: 'Lâm Đồng', region: 'Tây Nguyên', icon: '🌲', hot: true },
    { name: 'Buôn Ma Thuột', province: 'Đắk Lắk', region: 'Tây Nguyên', icon: '☕', hot: false },
    { name: 'Vinh', province: 'Nghệ An', region: 'Bắc Trung Bộ', icon: '📍', hot: false },
    { name: 'Thanh Hóa', province: 'Thanh Hóa', region: 'Bắc Trung Bộ', icon: '📍', hot: false },
    { name: 'Nam Định', province: 'Nam Định', region: 'Đồng bằng sông Hồng', icon: '📍', hot: false },
    { name: 'Thái Nguyên', province: 'Thái Nguyên', region: 'Đông Bắc', icon: '📍', hot: false },
    { name: 'Bắc Ninh', province: 'Bắc Ninh', region: 'Đồng bằng sông Hồng', icon: '📍', hot: false },
    { name: 'Hải Dương', province: 'Hải Dương', region: 'Đồng bằng sông Hồng', icon: '📍', hot: false },
    { name: 'Hà Giang', province: 'Hà Giang', region: 'Đông Bắc', icon: '📍', hot: false },
    { name: 'Hà Nam', province: 'Hà Nam', region: 'Đồng bằng sông Hồng', icon: '📍', hot: false },
    { name: 'Hà Tĩnh', province: 'Hà Tĩnh', region: 'Bắc Trung Bộ', icon: '📍', hot: false }
  ];

  if (Array.isArray(destinationsList)) {
    destinationsList.forEach(d => {
      if (!departureList.some(dep => dep.name.toLowerCase() === d.name.toLowerCase())) {
        departureList.push({ name: d.name, province: d.province || d.name, region: d.region || 'Việt Nam', icon: d.icon || '📍', hot: false });
      }
    });
  }

  function renderStartSuggestions(query) {
    if (!startDropdown) return;
    const cleanQuery = removeVietnameseTones(query);
    let matches = [];
    if (!cleanQuery) {
      matches = departureList.filter(d => d.hot).slice(0, 7);
    } else {
      matches = departureList.filter(d => {
        return removeVietnameseTones(d.name).includes(cleanQuery) || 
               removeVietnameseTones(d.province).includes(cleanQuery);
      }).slice(0, 7);
    }

    if (matches.length === 0) {
      startDropdown.style.display = 'none';
      return;
    }

    startDropdown.innerHTML = matches.map(item => `
      <div class="autocomplete-item start-autocomplete-item" data-name="${item.name}" style="padding:10px 14px;cursor:pointer;display:flex;align-items:center;gap:10px;">
        <span style="font-size:18px;">${item.icon || '📍'}</span>
        <div>
          <strong style="color:var(--color-text-main, #0f172a);font-size:13.5px;">${item.name}</strong>
          <span style="font-size:11.5px;color:var(--color-text-secondary, #64748b);display:block;">${item.province ? item.province + ' • ' : ''}${item.region || 'Điểm khởi hành'}</span>
        </div>
      </div>
    `).join('');
    startDropdown.style.display = 'block';

    startDropdown.querySelectorAll('.start-autocomplete-item').forEach(el => {
      el.addEventListener('click', () => {
        startLocInput.value = el.dataset.name;
        startDropdown.style.display = 'none';
        updateSummary();
      });
    });
  }

  if (startLocInput && startDropdown) {
    startLocInput.addEventListener('focus', () => renderStartSuggestions(startLocInput.value));
    startLocInput.addEventListener('input', () => renderStartSuggestions(startLocInput.value));
    document.addEventListener('click', (e) => {
      if (!startLocInput.contains(e.target) && !startDropdown.contains(e.target)) {
        startDropdown.style.display = 'none';
      }
    });
  }

  // ── Format Ngân sách với dấu chấm (.) phân cách hàng nghìn (VD: 500.000.000) ──
  function formatNumberWithDots(val) {
    if (val === null || val === undefined) return '';
    const clean = String(val).replace(/\D/g, '');
    if (!clean) return '';
    return clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function getRawBudget() {
    if (!budgetInput) return 5000000;
    const num = parseInt(String(budgetInput.value).replace(/\D/g, ''), 10);
    return isNaN(num) ? 5000000 : num;
  }

  function numberToVietnameseWords(num) {
    if (!num || num <= 0) return '';
    if (num >= 1000000000) {
      const ty = (num / 1000000000).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
      return `≈ ${ty} tỷ VNĐ`;
    }
    if (num >= 1000000) {
      const tr = (num / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
      return `≈ ${tr} triệu VNĐ`;
    }
    if (num >= 1000) {
      const k = (num / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
      return `≈ ${k} nghìn VNĐ`;
    }
    return `≈ ${num.toLocaleString('vi-VN')} VNĐ`;
  }

  function updateBudgetWordsHint() {
    const hintEl = document.getElementById('budget-words-hint');
    if (hintEl) {
      const raw = getRawBudget();
      hintEl.textContent = numberToVietnameseWords(raw);
    }
  }

  if (budgetInput) {
    // Khởi tạo định dạng ban đầu với dấu chấm
    budgetInput.value = formatNumberWithDots(budgetInput.value || 5000000);
    updateBudgetWordsHint();

    budgetInput.addEventListener('input', function() {
      const raw = this.value.replace(/\D/g, '');
      this.value = formatNumberWithDots(raw);
      updateBudgetWordsHint();
      updateSummary();
    });
  }

  // Nếu người dùng chọn chế độ tự lên lịch (manual), hiển thị nút tạo nhanh mở bản đồ
  if (incomingMode === 'manual' || incomingMode === 'self') {
    const step1 = document.getElementById('step-1');
    if (step1) {
      const manualNotice = document.createElement('div');
      manualNotice.style.cssText = 'background:#f0fdfa;border:1.5px solid #99f6e4;border-radius:18px;padding:16px 20px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;';
      manualNotice.innerHTML = `
        <div>
          <div style="font-weight:700;color:#0f766e;font-size:14.5px;">✏️ Chế độ tự thiết lập lịch trình du lịch</div>
          <div style="font-size:12.5px;color:#64748b;margin-top:2px;">Bạn có thể mở ngay bản đồ tương tác để tự do thêm địa điểm và sắp xếp thứ tự!</div>
        </div>
        <button type="button" id="btn-quick-manual-create" class="btn btn-primary btn-sm" style="border-radius:14px;padding:9px 18px;font-weight:700;">
          Mở bản đồ & Tự tạo ngay →
        </button>
      `;
      step1.insertBefore(manualNotice, step1.firstChild);

      document.getElementById('btn-quick-manual-create')?.addEventListener('click', () => {
        createManualTrip();
      });
    }
  }

  async function createManualTrip() {
    const dest = destInput.value.trim() || 'Việt Nam';
    const sDate = startDateInput.value || new Date().toISOString().split('T')[0];
    const eDate = endDateInput.value || sDate;
    const start = new Date(sDate);
    const end = new Date(eDate);
    const durationDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);

    const days = [];
    for (let i = 1; i <= durationDays; i++) {
      const curDate = new Date(start);
      curDate.setDate(start.getDate() + (i - 1));
      days.push({
        day: i,
        date: curDate.toISOString().split('T')[0],
        title: `Ngày ${i}: Khám phá ${dest}`,
        activities: [
          {
            id: Date.now() + i * 10,
            time: '08:30 - 10:00',
            place: `Điểm dừng Ngày ${i} tại ${dest}`,
            description: 'Nhấn "+ Thêm địa điểm" để tự do thêm danh lam thắng cảnh bạn muốn đến.',
            estimatedCost: 50000,
            transport: 'Tự do'
          }
        ]
      });
    }

    const payload = {
      title: tripNameInput.value.trim() || `Lịch trình tự tạo: ${dest} ${durationDays}N${Math.max(1, durationDays - 1)}Đ`,
      destination: dest,
      startingLocation: startLocInput ? startLocInput.value.trim() : '',
      startDate: sDate,
      endDate: eDate,
      duration: durationDays,
      participants: parseInt(travelersInput.value, 10) || 2,
      totalBudget: getRawBudget(),
      travelStyle: 'Tự do',
      travelPace: selectedPace,
      interests: getSelectedInterests(),
      days: days
    };

    try {
      const res = await API.trips.create(payload);
      const newId = res.data?.id || 1;
      if (window.toast) window.toast.success('Đã khởi tạo lịch trình tự tạo thành công! Đang mở bản đồ...');
      setTimeout(() => {
        window.location.href = `/trip-detail.html?id=${newId}`;
      }, 400);
    } catch (e) {
      window.location.href = `/trip-detail.html?id=1`;
    }
  }

  // 3. Pace selection
  let selectedPace = 'Cân bằng';
  const paceCards = document.querySelectorAll('.pace-card');
  paceCards.forEach(card => {
    card.addEventListener('click', () => {
      paceCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedPace = card.dataset.pace;
      updateSummary();
    });
  });

  // 4. Interests selection
  const interestChips = document.querySelectorAll('#interests-chip-grid .style-chip');
  interestChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
      updateSummary();
    });
  });

  function getSelectedInterests() {
    const list = [];
    document.querySelectorAll('#interests-chip-grid .style-chip.selected').forEach(c => {
      list.push(c.dataset.val);
    });
    return list;
  }

  // 5. Real-time Summary Update
  function updateSummary() {
    const dest = destInput.value.trim() || 'Chưa chọn';
    const sDate = startDateInput.value;
    const eDate = endDateInput.value;
    const travelers = travelersInput.value || 2;
    const budget = getRawBudget();

    sumDest.textContent = dest;
    sumTravelers.textContent = `${travelers} người`;
    sumBudget.textContent = window.formatVND(budget);
    sumPace.textContent = selectedPace;

    if (sDate && eDate) {
      const start = new Date(sDate);
      const end = new Date(eDate);
      const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
      sumDuration.textContent = `${days} Ngày ${Math.max(1, days - 1)} Đêm`;
      sumDates.textContent = `${window.formatDateVN(sDate)} - ${window.formatDateVN(eDate)}`;
    } else {
      sumDuration.textContent = '--';
      sumDates.textContent = '--';
    }

    const interests = getSelectedInterests();
    sumInterestsChips.innerHTML = interests.map(i => `
      <span class="summary-badge">${i}</span>
    `).join('');

    // Also update Step 5 Review
    const rDest = document.getElementById('review-dest');
    const rDates = document.getElementById('review-dates');
    const rBudget = document.getElementById('review-budget');
    const rPace = document.getElementById('review-pace');
    const rInterests = document.getElementById('review-interests');

    if (rDest) rDest.textContent = `${dest} (Khởi hành: ${startLocInput.value || 'TP.HCM'})`;
    if (rDates) rDates.textContent = sumDuration.textContent;
    if (rBudget) rBudget.textContent = `${travelers} người • ${window.formatVND(budget)}`;
    if (rPace) rPace.textContent = `${selectedPace} • ${transportSelect.value}`;
    if (rInterests) {
      rInterests.innerHTML = interests.map(i => `
        <span class="badge badge-primary">${i}</span>
      `).join('');
    }
  }

  // Listen to inputs
  [destInput, startLocInput, startDateInput, endDateInput, travelersInput, budgetInput, transportSelect].forEach(inp => {
    if (inp) inp.addEventListener('input', updateSummary);
  });
  updateSummary();

  // 6. Navigation between steps
  function goToStep(step) {
    if (step < 1 || step > totalSteps) return;

    // Validate current step before advancing
    if (step > currentStep && !validateStep(currentStep)) {
      return;
    }

    currentStep = step;

    // Update step visibility
    stepContents.forEach(c => c.classList.remove('active'));
    const targetContent = document.getElementById(`step-${step}`);
    if (targetContent) targetContent.classList.add('active');

    // Update stepper circles
    stepItems.forEach(item => {
      const s = parseInt(item.dataset.step, 10);
      item.classList.remove('active', 'completed');
      if (s === step) item.classList.add('active');
      else if (s < step) item.classList.add('completed');
    });

    // Update progress bar fill
    const progressPercent = ((step - 1) / (totalSteps - 1)) * 100;
    progressFill.style.width = `${progressPercent}%`;

    // Update buttons
    prevBtn.style.visibility = step === 1 ? 'hidden' : 'visible';
    if (step === totalSteps) {
      nextBtn.style.display = 'none';
      generateAiBtn.style.display = 'inline-flex';
    } else {
      nextBtn.style.display = 'inline-flex';
      generateAiBtn.style.display = 'none';
    }

    window.scrollTo({ top: 120, behavior: 'smooth' });
  }

  function validateStep(step) {
    if (step === 1) {
      // Step 1: Basic trip info (destination, dates, travelers)
      const dest = destInput.value.trim();
      const sDate = startDateInput.value;
      const eDate = endDateInput.value;

      if (!dest) {
        window.toast?.error('Vui lòng nhập điểm đến của chuyến đi');
        destInput.focus();
        return false;
      }
      if (!sDate || !eDate) {
        window.toast?.error('Vui lòng chọn ngày bắt đầu và kết thúc');
        return false;
      }
      if (new Date(eDate) < new Date(sDate)) {
        window.toast?.error('Ngày kết thúc không được trước ngày bắt đầu');
        endDateInput.focus();
        return false;
      }
      return true;
    }

    if (step === 2) {
      // Step 2: Preferences (budget, transport, interests)
      const travelers = parseInt(travelersInput?.value, 10);
      const budget = getRawBudget();

      if (isNaN(travelers) || travelers < 1) {
        window.toast?.error('Số người tham gia phải lớn hơn 0');
        travelersInput?.focus();
        return false;
      }
      if (isNaN(budget) || budget <= 0) {
        window.toast?.error('Ngân sách dự kiến phải lớn hơn 0');
        budgetInput?.focus();
        return false;
      }
      return true;
    }

    return true;
  }

  // Button actions
  prevBtn.addEventListener('click', () => goToStep(currentStep - 1));
  nextBtn.addEventListener('click', () => goToStep(currentStep + 1));

  stepItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = parseInt(item.dataset.step, 10);
      if (target <= currentStep || validateStep(currentStep)) {
        goToStep(target);
      }
    });
  });

  // 7. Form Submit -> AI Generation Process
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    // Show loading overlay
    overlay.classList.add('active');

    // Simulate real AI progression steps
    setTimeout(() => {
      document.getElementById('ai-task-2').classList.replace('current', 'done');
      document.getElementById('ai-task-2').querySelector('span').textContent = '✓';
      document.getElementById('ai-task-3').classList.add('current');
    }, 900);

    setTimeout(() => {
      document.getElementById('ai-task-3').classList.replace('current', 'done');
      document.getElementById('ai-task-3').querySelector('span').textContent = '✓';
      document.getElementById('ai-task-4').classList.add('current');
    }, 1800);

    // Calculate duration
    const sDate = startDateInput.value;
    const eDate = endDateInput.value;
    const start = new Date(sDate);
    const end = new Date(eDate);
    const durationDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);

    const payload = {
      title: tripNameInput.value.trim() || `Chuyến đi ${destInput.value.trim()} ${durationDays}N${Math.max(1, durationDays - 1)}Đ`,
      destination: destInput.value.trim(),
      startingLocation: startLocInput.value.trim(),
      startDate: sDate,
      endDate: eDate,
      duration: durationDays,
      participants: parseInt(travelersInput.value, 10),
      totalBudget: getRawBudget(),
      travelStyle: document.querySelector('input[name="budget-tier"]:checked')?.value || 'Tiêu chuẩn',
      travelPace: selectedPace,
      interests: getSelectedInterests(),
      mustVisit: mustVisitInput.value.trim(),
      avoid: avoidInput.value.trim(),
      notes: notesInput.value.trim()
    };

    try {
      // 1. Call AI generation endpoint
      const aiResult = await API.trips.generateItinerary({
        destination: payload.destination,
        days: payload.duration,
        startDate: payload.startDate,
        travelStyle: payload.travelStyle,
        travelPace: payload.travelPace,
        interests: payload.interests,
        budget: payload.totalBudget
      });

      payload.days = aiResult.data.days;

      // 2. Create the trip via API
      const createRes = await API.trips.create(payload);
      const newTripId = createRes.data?.id || 1;

      setTimeout(() => {
        overlay.classList.remove('active');
        window.toast.success('AI đã kiến tạo lịch trình thành công!');
        window.location.href = `/trip-detail.html?id=${newTripId}`;
      }, 2600);
    } catch (err) {
      overlay.classList.remove('active');
      window.toast.error(`Có lỗi xảy ra: ${err.message}. Đã tạo bản nháp thay thế.`);
      setTimeout(() => {
        window.location.href = `/trip-detail.html?id=1`;
      }, 1000);
    }
  });
});
