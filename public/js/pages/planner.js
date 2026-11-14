/**
 * AI TravelMate - AI Trip Planner Multi-Step Form Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  let currentStep = 1;
  const totalSteps = 5;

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
  const quickDraft = sessionStorage.getItem('travelmate_quick_draft');
  if (quickDraft) {
    try {
      const data = JSON.parse(quickDraft);
      if (data.destination) {
        destInput.value = data.destination;
        tripNameInput.value = `Chuyáº¿n Ä‘i ${data.destination}`;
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
  const qDest = urlParams.get('destination');
  if (qDest) {
    destInput.value = decodeURIComponent(qDest);
    tripNameInput.value = `KhÃ¡m phÃ¡ ${decodeURIComponent(qDest)}`;
  }

  // 3. Pace selection
  let selectedPace = 'CÃ¢n báº±ng';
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
    const dest = destInput.value.trim() || 'ChÆ°a chá»n';
    const sDate = startDateInput.value;
    const eDate = endDateInput.value;
    const travelers = travelersInput.value || 2;
    const budget = budgetInput.value || 0;

    sumDest.textContent = dest;
    sumTravelers.textContent = `${travelers} ngÆ°á»i`;
    sumBudget.textContent = window.formatVND(budget);
    sumPace.textContent = selectedPace;

    if (sDate && eDate) {
      const start = new Date(sDate);
      const end = new Date(eDate);
      const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
      sumDuration.textContent = `${days} NgÃ y ${Math.max(1, days - 1)} ÄÃªm`;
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

    if (rDest) rDest.textContent = `${dest} (Khá»Ÿi hÃ nh: ${startLocInput.value || 'TP.HCM'})`;
    if (rDates) rDates.textContent = sumDuration.textContent;
    if (rBudget) rBudget.textContent = `${travelers} ngÆ°á»i â€¢ ${window.formatVND(budget)}`;
    if (rPace) rPace.textContent = `${selectedPace} â€¢ ${transportSelect.value}`;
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
      const dest = destInput.value.trim();
      const sDate = startDateInput.value;
      const eDate = endDateInput.value;

      if (!dest) {
        window.toast.error('Vui lÃ²ng nháº­p Ä‘iá»ƒm Ä‘áº¿n cá»§a chuyáº¿n Ä‘i');
        destInput.focus();
        return false;
      }
      if (!sDate || !eDate) {
        window.toast.error('Vui lÃ²ng chá»n ngÃ y báº¯t Ä‘áº§u vÃ  káº¿t thÃºc');
        return false;
      }
      if (new Date(eDate) < new Date(sDate)) {
        window.toast.error('NgÃ y káº¿t thÃºc khÃ´ng Ä‘Æ°á»£c trÆ°á»›c ngÃ y báº¯t Ä‘áº§u');
        endDateInput.focus();
        return false;
      }
      return true;
    }

    if (step === 2) {
      const travelers = parseInt(travelersInput.value, 10);
      const budget = parseInt(budgetInput.value, 10);

      if (isNaN(travelers) || travelers < 1) {
        window.toast.error('Sá»‘ ngÆ°á»i tham gia pháº£i lá»›n hÆ¡n 0');
        travelersInput.focus();
        return false;
      }
      if (isNaN(budget) || budget <= 0) {
        window.toast.error('NgÃ¢n sÃ¡ch dá»± kiáº¿n pháº£i lá»›n hÆ¡n 0');
        budgetInput.focus();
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
      document.getElementById('ai-task-2').querySelector('span').textContent = 'âœ“';
      document.getElementById('ai-task-3').classList.add('current');
    }, 900);

    setTimeout(() => {
      document.getElementById('ai-task-3').classList.replace('current', 'done');
      document.getElementById('ai-task-3').querySelector('span').textContent = 'âœ“';
      document.getElementById('ai-task-4').classList.add('current');
    }, 1800);

    // Calculate duration
    const sDate = startDateInput.value;
    const eDate = endDateInput.value;
    const start = new Date(sDate);
    const end = new Date(eDate);
    const durationDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);

    const payload = {
      title: tripNameInput.value.trim() || `Chuyáº¿n Ä‘i ${destInput.value.trim()} ${durationDays}N${Math.max(1, durationDays - 1)}Ä`,
      destination: destInput.value.trim(),
      startingLocation: startLocInput.value.trim(),
      startDate: sDate,
      endDate: eDate,
      duration: durationDays,
      participants: parseInt(travelersInput.value, 10),
      totalBudget: parseInt(budgetInput.value, 10),
      travelStyle: document.querySelector('input[name="budget-tier"]:checked')?.value || 'TiÃªu chuáº©n',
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
        window.toast.success('AI Ä‘Ã£ kiáº¿n táº¡o lá»‹ch trÃ¬nh thÃ nh cÃ´ng!');
        window.location.href = `/trip-detail.html?id=${newTripId}`;
      }, 2600);
    } catch (err) {
      overlay.classList.remove('active');
      window.toast.error(`CÃ³ lá»—i xáº£y ra: ${err.message}. ÄÃ£ táº¡o báº£n nhÃ¡p thay tháº¿.`);
      setTimeout(() => {
        window.location.href = `/trip-detail.html?id=1`;
      }, 1000);
    }
  });
});

