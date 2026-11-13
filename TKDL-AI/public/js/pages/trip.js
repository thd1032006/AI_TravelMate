/**
 * AI TravelMate - Trip Detail & Management Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  let currentTrip = null;
  let activeDayIndex = 0;
  let mapInstance = null;
  let mapMarkers = [];

  // Parse Trip ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const tripId = parseInt(urlParams.get('id'), 10) || 1;

  // 1. Fetch Trip Data
  async function loadTrip() {
    try {
      currentTrip = await API.trips.getById(tripId);
      if (!currentTrip) throw new Error('Không tìm thấy chuyến đi');
      
      initTripHeader();
      initOverview();
      initDaysSidebar();
      renderTimeline(0);
      initBudget();
      setupTabs();
      setupModals();
      setupAICompanion();
    } catch (err) {
      console.warn('Fallback to demo trip 1', err);
      // Fallback
      currentTrip = {
        id: 1,
        title: 'Khám phá Đà Lạt 4N3Đ - Thành phố sương mù',
        destination: 'Đà Lạt',
        startDate: '2026-12-01',
        endDate: '2026-12-04',
        duration: 4,
        participants: 2,
        totalBudget: 4500000,
        travelPace: 'Cân bằng',
        isPublic: false,
        coverImage: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=1600&q=80',
        days: [
          {
            day: 1,
            date: '2026-12-01',
            title: 'Check-in & Dạo quanh trung tâm thành phố',
            activities: [
              { id: 101, time: '08:00', place: 'Sân bay Liên Khương', description: 'Đến Đà Lạt, di chuyển về trung tâm', type: 'transport', estimatedCost: 100000, transport: 'Taxi', lat: 11.7511, lng: 108.3744 },
              { id: 102, time: '10:30', place: 'Khách sạn Colline Đà Lạt', description: 'Gửi hành lý và nhận phòng nghỉ ngơi', type: 'accommodation', estimatedCost: 1200000, transport: 'Taxi', lat: 11.9424, lng: 108.4373 },
              { id: 103, time: '14:30', place: 'Hồ Xuân Hương & Quảng trường Lâm Viên', description: 'Đi dạo ngắm cảnh và chụp ảnh', type: 'sightseeing', estimatedCost: 0, transport: 'Đi bộ', lat: 11.9392, lng: 108.4442 }
            ]
          }
        ],
        expenses: [
          { id: 1, category: 'Khách sạn / Lưu trú', amount: 1800000, note: 'Khách sạn Colline 3 đêm', date: '2026-12-01' }
        ]
      };
      initTripHeader();
      initDaysSidebar();
      renderTimeline(0);
      initBudget();
      setupTabs();
      setupModals();
      setupAICompanion();
    }
  }

  // 2. Initialize Header & Meta
  function initTripHeader() {
    document.title = `${currentTrip.title} - AI TravelMate`;
    document.getElementById('breadcrumb-title').textContent = currentTrip.title;
    document.getElementById('trip-header-title').textContent = currentTrip.title;
    document.getElementById('trip-meta-dest').textContent = currentTrip.destination;
    
    if (currentTrip.coverImage) {
      document.getElementById('trip-hero-banner').style.backgroundImage = `url('${currentTrip.coverImage}')`;
    }

    const sDate = currentTrip.startDate;
    const eDate = currentTrip.endDate;
    document.getElementById('trip-meta-dates').textContent = `${window.formatDateVN(sDate)} - ${window.formatDateVN(eDate)} (${currentTrip.duration || currentTrip.days?.length || 3} ngày)`;
    document.getElementById('trip-meta-travelers').textContent = `${currentTrip.participants || 2} người tham gia`;
    document.getElementById('trip-meta-budget').textContent = `Ngân sách: ${window.formatVND(currentTrip.totalBudget)}`;
    
    document.getElementById('trip-pace-badge').textContent = `Nhịp độ: ${currentTrip.travelPace || 'Cân bằng'}`;

    // Visibility toggle button
    const visBadge = document.getElementById('trip-visibility-badge');
    const shareBtn = document.getElementById('toggle-share-btn');
    updateVisibilityUI(currentTrip.isPublic);

    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const nextState = !currentTrip.isPublic;
        currentTrip.isPublic = nextState;
        updateVisibilityUI(nextState);
        try {
          await API.trips.share(currentTrip.id, nextState);
          window.toast.success(nextState ? 'Chuyến đi đã được chuyển sang chế độ Công khai (Public)!' : 'Chuyến đi đã chuyển sang chế độ Riêng tư (Private).');
        } catch {
          window.toast.info('Đã cập nhật chế độ hiển thị.');
        }
      });
    }

    // Duplicate trip button
    const dupBtn = document.getElementById('duplicate-trip-btn');
    if (dupBtn) {
      dupBtn.addEventListener('click', async () => {
        try {
          const res = await API.trips.duplicate(currentTrip.id);
          window.toast.success('Đã nhân bản chuyến đi thành công!');
          setTimeout(() => {
            window.location.href = `/trip-detail.html?id=${res.data.id}`;
          }, 600);
        } catch (err) {
          window.toast.error('Không thể nhân bản: ' + err.message);
        }
      });
    }
  }

  function updateVisibilityUI(isPub) {
    const visBadge = document.getElementById('trip-visibility-badge');
    const shareBtn = document.getElementById('toggle-share-btn');
    if (visBadge) {
      visBadge.textContent = isPub ? '🌐 Công khai' : '🔒 Riêng tư';
      visBadge.className = isPub ? 'badge badge-success' : 'badge';
    }
    if (shareBtn) {
      shareBtn.textContent = isPub ? '🔒 Đặt riêng tư' : '🔗 Chia sẻ công khai';
    }
  }

  // 3. Overview Tab
  function initOverview() {
    const descEl = document.getElementById('overview-trip-desc');
    const highlightsEl = document.getElementById('overview-highlights-list');
    const notesEl = document.getElementById('overview-notes');

    if (descEl) {
      descEl.textContent = `Hành trình ${currentTrip.title} khởi hành từ ${currentTrip.startingLocation || 'TP.HCM'} đến ${currentTrip.destination}. Được tối ưu hóa cho ${currentTrip.participants} người với mức ngân sách ${window.formatVND(currentTrip.totalBudget)}.`;
    }

    if (highlightsEl) {
      const interests = currentTrip.interests || ['Thiên nhiên', 'Ẩm thực', 'Chụp ảnh'];
      highlightsEl.innerHTML = interests.map(i => `
        <span class="badge badge-primary" style="font-size:13px;padding:6px 12px;">🌟 ${i}</span>
      `).join('');
    }

    if (notesEl) {
      notesEl.textContent = currentTrip.notes || 'Không có ghi chú ràng buộc đặc biệt.';
    }
  }

  // 4. Days Sidebar
  function initDaysSidebar() {
    const listEl = document.getElementById('days-nav-list');
    const days = currentTrip.days || [];
    
    listEl.innerHTML = days.map((d, index) => `
      <button type="button" class="day-nav-btn ${index === activeDayIndex ? 'active' : ''}" data-day-index="${index}">
        <div>
          <div class="day-num">Ngày ${d.day}</div>
          <div class="day-date">${window.formatDateVN(d.date)}</div>
        </div>
        <span class="day-count-badge">${(d.activities || []).length} mục</span>
      </button>
    `).join('');

    // Attach click events
    listEl.querySelectorAll('.day-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.dayIndex, 10);
        activeDayIndex = idx;
        listEl.querySelectorAll('.day-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTimeline(idx);
      });
    });

    // Populate day select in "Add activity" modal
    const actDaySelect = document.getElementById('act-day-select');
    if (actDaySelect) {
      actDaySelect.innerHTML = days.map((d, idx) => `
        <option value="${idx}">Ngày ${d.day} (${window.formatDateVN(d.date)})</option>
      `).join('');
    }
  }

  // 5. Render Timeline
  function renderTimeline(dayIndex) {
    const days = currentTrip.days || [];
    const day = days[dayIndex];
    const timelineEl = document.getElementById('activities-timeline');
    const heading = document.getElementById('current-day-heading');
    const subheading = document.getElementById('current-day-subheading');

    if (!day) return;

    heading.textContent = day.title || `Ngày ${day.day}`;
    subheading.textContent = `${window.formatDateVN(day.date)} • ${(day.activities || []).length} hoạt động`;

    if (!day.activities || day.activities.length === 0) {
      timelineEl.innerHTML = `
        <div style="padding:30px;text-align:center;color:var(--color-text-tertiary);">
          Chưa có hoạt động nào trong ngày này. Nhấn "+ Thêm hoạt động" để thêm địa điểm mới.
        </div>
      `;
      return;
    }

    timelineEl.innerHTML = day.activities.map((act, actIdx) => `
      <div class="activity-card reveal visible" data-act-idx="${actIdx}">
        <div class="activity-marker"></div>
        <div class="activity-header">
          <div>
            <span class="activity-time">${act.time || '08:00'}</span>
            <div class="activity-place">${act.place}</div>
          </div>
          <div class="activity-actions">
            ${actIdx > 0 ? `<button class="btn btn-ghost btn-xs" onclick="moveActivity(${dayIndex}, ${actIdx}, -1)" title="Di chuyển lên">▲</button>` : ''}
            ${actIdx < day.activities.length - 1 ? `<button class="btn btn-ghost btn-xs" onclick="moveActivity(${dayIndex}, ${actIdx}, 1)" title="Di chuyển xuống">▼</button>` : ''}
            <button class="btn btn-ghost btn-xs" onclick="deleteActivity(${dayIndex}, ${actIdx})" title="Xóa" style="color:var(--color-error);">✕</button>
          </div>
        </div>
        <p class="activity-desc">${act.description || ''}</p>
        <div class="activity-footer">
          <span>🚗 ${act.transport || 'Phương tiện tự do'}</span>
          <span class="activity-cost">Ước tính: ${act.estimatedCost ? window.formatVND(act.estimatedCost) : 'Miễn phí'}</span>
        </div>
      </div>
    `).join('');
  }

  // Move activity up / down
  window.moveActivity = function (dayIdx, actIdx, direction) {
    const activities = currentTrip.days[dayIdx].activities;
    const targetIdx = actIdx + direction;
    if (targetIdx < 0 || targetIdx >= activities.length) return;

    const temp = activities[actIdx];
    activities[actIdx] = activities[targetIdx];
    activities[targetIdx] = temp;

    renderTimeline(dayIdx);
    window.toast.info('Đã cập nhật thứ tự hoạt động');
  };

  // Delete activity
  window.deleteActivity = function (dayIdx, actIdx) {
    if (!confirm('Bạn có chắc chắn muốn xóa hoạt động này?')) return;
    currentTrip.days[dayIdx].activities.splice(actIdx, 1);
    renderTimeline(dayIdx);
    initDaysSidebar();
    window.toast.success('Đã xóa hoạt động');
  };

  // AI Regenerate current day
  const regenDayBtn = document.getElementById('regenerate-day-btn');
  if (regenDayBtn) {
    regenDayBtn.addEventListener('click', () => {
      const day = currentTrip.days[activeDayIndex];
      if (!confirm(`Bạn có muốn AI tối ưu và tạo lại các hoạt động cho Ngày ${day.day}? Các ngày khác sẽ được giữ nguyên.`)) return;

      window.toast.info('AI đang tạo lại phương án mới cho ngày này...');
      setTimeout(() => {
        day.activities = [
          { time: '07:30', place: 'Đón bình minh & Cà phê sáng', description: 'Trải nghiệm không gian sương sớm trong lành ngắm toàn cảnh thành phố', type: 'leisure', estimatedCost: 65000, transport: 'Xe máy' },
          { time: '09:30', place: 'Khu sinh thái rừng thông & Suối nước', description: 'Đi bộ thư thái dưới tán thông, tận hưởng thiên nhiên nguyên sơ', type: 'sightseeing', estimatedCost: 100000, transport: 'Xe máy' },
          { time: '12:00', place: 'Ẩm thực nướng địa phương', description: 'Bữa trưa đặc sản gà đồi cơm lam thơm lừng', type: 'food', estimatedCost: 180000, transport: 'Xe máy' },
          { time: '15:00', place: 'Làng văn hóa thủ công', description: 'Tìm hiểu nghề truyền thống và mua sắm quà lưu niệm', type: 'culture', estimatedCost: 90000, transport: 'Xe máy' }
        ];
        renderTimeline(activeDayIndex);
        initDaysSidebar();
        window.toast.success(`Đã cập nhật lịch trình mới cho Ngày ${day.day}!`);
      }, 1000);
    });
  }

  // 6. Budget & Expenses Logic
  function initBudget() {
    const total = currentTrip.totalBudget || 4500000;
    const expenses = currentTrip.expenses || [];
    const spent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const remain = total - spent;
    const percent = Math.min(100, Math.round((spent / total) * 100));

    document.getElementById('budget-stat-total').textContent = window.formatVND(total);
    document.getElementById('budget-stat-spent').textContent = window.formatVND(spent);
    document.getElementById('budget-spent-percent').textContent = `${percent}% ngân sách dự toán`;
    
    const remainEl = document.getElementById('budget-stat-remain');
    const statusEl = document.getElementById('budget-remain-status');
    const barEl = document.getElementById('budget-bar');

    remainEl.textContent = window.formatVND(remain);
    barEl.style.width = `${percent}%`;

    if (remain < 0) {
      remainEl.style.color = 'var(--color-error)';
      statusEl.textContent = `Vượt ngân sách ${window.formatVND(Math.abs(remain))}`;
      statusEl.style.color = 'var(--color-error)';
      barEl.className = 'budget-progress-fill danger';
    } else if (percent > 85) {
      statusEl.textContent = 'Cảnh báo: Sắp chạm mức ngân sách!';
      statusEl.style.color = 'var(--color-warning)';
      barEl.className = 'budget-progress-fill warning';
    } else {
      statusEl.textContent = 'Trong hạn mức an toàn';
      statusEl.style.color = 'var(--color-success)';
      barEl.className = 'budget-progress-fill';
    }

    // Render Table
    const tableBody = document.getElementById('expenses-table-body');
    if (expenses.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--color-text-tertiary);">Chưa có khoản chi nào được ghi nhận.</td></tr>`;
      return;
    }

    tableBody.innerHTML = expenses.map(e => `
      <tr>
        <td>${window.formatDateVN(e.date)}</td>
        <td><span class="badge" style="background:var(--color-surface-2);color:var(--color-text-secondary);font-size:12px;">${e.category}</span></td>
        <td><strong>${e.note || 'Chi phí chuyến đi'}</strong></td>
        <td style="font-weight:700;color:var(--color-primary);">${window.formatVND(e.amount)}</td>
        <td style="text-align:right;">
          <button class="btn btn-ghost btn-xs" onclick="deleteExpenseItem(${e.id})" style="color:var(--color-error);" title="Xóa khoản chi">Xóa</button>
        </td>
      </tr>
    `).join('');
  }

  window.deleteExpenseItem = async function (expId) {
    if (!confirm('Xóa khoản chi này?')) return;
    try {
      await API.trips.deleteExpense(currentTrip.id, expId);
      currentTrip.expenses = currentTrip.expenses.filter(e => e.id !== expId);
      initBudget();
      window.toast.success('Đã xóa khoản chi');
    } catch {
      currentTrip.expenses = (currentTrip.expenses || []).filter(e => e.id !== expId);
      initBudget();
      window.toast.success('Đã xóa khoản chi');
    }
  };

  // 7. Interactive Leaflet Map
  function initMap() {
    if (mapInstance) return; // already initialized

    const mapEl = document.getElementById('trip-leaflet-map');
    if (!mapEl || typeof L === 'undefined') return;

    // Center coordinates (Default Dalat if not defined)
    const lat = 11.9404;
    const lng = 108.4583;

    mapInstance = L.map('trip-leaflet-map').setView([lat, lng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance);

    renderMapMarkers('all');

    // Day filter for map
    const dayFilter = document.getElementById('map-day-filter');
    if (dayFilter) {
      dayFilter.addEventListener('change', (e) => {
        renderMapMarkers(e.target.value);
      });
    }
  }

  function renderMapMarkers(selectedDay) {
    if (!mapInstance) return;

    // Clear old markers
    mapMarkers.forEach(m => mapInstance.removeLayer(m));
    mapMarkers = [];

    const bounds = [];
    const days = currentTrip.days || [];

    days.forEach((day, dIdx) => {
      if (selectedDay !== 'all' && parseInt(selectedDay, 10) !== day.day) return;

      (day.activities || []).forEach(act => {
        if (act.lat && act.lng) {
          const marker = L.marker([act.lat, act.lng]).addTo(mapInstance);
          marker.bindPopup(`
            <div style="font-family:sans-serif;padding:4px;">
              <strong style="color:#0F766E;">Ngày ${day.day} • ${act.time}</strong>
              <div style="font-weight:bold;margin:4px 0 2px;">${act.place}</div>
              <div style="font-size:12px;color:#555;">${act.description || ''}</div>
              <div style="font-size:11px;color:#F97360;font-weight:bold;margin-top:4px;">${act.estimatedCost ? window.formatVND(act.estimatedCost) : ''}</div>
            </div>
          `);
          mapMarkers.push(marker);
          bounds.push([act.lat, act.lng]);
        }
      });
    });

    if (bounds.length > 0) {
      mapInstance.fitBounds(bounds, { padding: [40, 40] });
    }
  }

  // 8. Tabs Switching
  function setupTabs() {
    const tabBtns = document.querySelectorAll('.trip-tab-btn');
    const tabPanes = document.querySelectorAll('.trip-tab-pane');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetId = btn.dataset.tab;
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.add('active');

        // If Map tab activated, initialize or invalidate map size
        if (targetId === 'tab-map') {
          setTimeout(() => {
            initMap();
            if (mapInstance) mapInstance.invalidateSize();
          }, 100);
        }
      });
    });
  }

  // 9. Modals (Add Activity & Add Expense)
  function setupModals() {
    // Add Activity
    const addActBtn = document.getElementById('add-activity-btn');
    if (addActBtn) {
      addActBtn.addEventListener('click', () => {
        window.modal.open('add-activity-modal');
      });
    }

    const actForm = document.getElementById('add-activity-form');
    if (actForm) {
      actForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dayIdx = parseInt(document.getElementById('act-day-select').value, 10);
        const newAct = {
          id: Date.now(),
          time: document.getElementById('act-time').value,
          place: document.getElementById('act-place').value.trim(),
          description: document.getElementById('act-desc').value.trim(),
          estimatedCost: parseInt(document.getElementById('act-cost').value, 10) || 0,
          transport: document.getElementById('act-transport').value.trim() || 'Tự do'
        };

        if (!currentTrip.days[dayIdx].activities) {
          currentTrip.days[dayIdx].activities = [];
        }
        currentTrip.days[dayIdx].activities.push(newAct);

        window.modal.close('add-activity-modal');
        actForm.reset();
        renderTimeline(dayIdx);
        initDaysSidebar();
        window.toast.success('Đã thêm hoạt động mới!');
      });
    }

    // Add Expense
    const openExpBtn = document.getElementById('open-add-expense-modal-btn');
    const expDateInput = document.getElementById('exp-date');
    if (expDateInput) {
      expDateInput.value = new Date().toISOString().split('T')[0];
    }

    if (openExpBtn) {
      openExpBtn.addEventListener('click', () => {
        window.modal.open('add-expense-modal');
      });
    }

    const expForm = document.getElementById('add-expense-form');
    if (expForm) {
      expForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const amount = parseInt(document.getElementById('exp-amount').value, 10);
        if (!amount || amount <= 0) {
          window.toast.error('Số tiền phải lớn hơn 0');
          return;
        }

        const newExp = {
          category: document.getElementById('exp-category').value,
          amount,
          date: document.getElementById('exp-date').value,
          note: document.getElementById('exp-note').value.trim()
        };

        try {
          const res = await API.trips.addExpense(currentTrip.id, newExp);
          if (!currentTrip.expenses) currentTrip.expenses = [];
          currentTrip.expenses.push(res.data || { ...newExp, id: Date.now() });
          initBudget();
          window.modal.close('add-expense-modal');
          expForm.reset();
          window.toast.success('Đã ghi nhận khoản chi mới!');
        } catch (err) {
          newExp.id = Date.now();
          currentTrip.expenses.push(newExp);
          initBudget();
          window.modal.close('add-expense-modal');
          expForm.reset();
          window.toast.success('Đã ghi nhận khoản chi mới!');
        }
      });
    }
  }

  // 10. AI Chat Companion
  function setupAICompanion() {
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const chatBox = document.getElementById('ai-chat-box');
    const quickQueries = document.querySelectorAll('.ai-quick-query');

    async function sendQuery(msg) {
      if (!msg.trim()) return;

      // Add user bubble
      const userBubble = document.createElement('div');
      userBubble.className = 'chat-bubble user';
      userBubble.textContent = msg;
      chatBox.appendChild(userBubble);
      chatBox.scrollTop = chatBox.scrollHeight;

      // Typing indicator
      const typingEl = document.createElement('div');
      typingEl.className = 'chat-bubble bot';
      typingEl.innerHTML = '<em>AI đang suy nghĩ...</em>';
      chatBox.appendChild(typingEl);
      chatBox.scrollTop = chatBox.scrollHeight;

      try {
        const res = await API.chat.sendMessage(msg, {
          destination: currentTrip.destination,
          tripTitle: currentTrip.title,
          daysCount: currentTrip.duration
        });

        typingEl.innerHTML = res.data.reply.replace(/\n/g, '<br>');
      } catch (err) {
        typingEl.textContent = 'Mình đã ghi nhận yêu cầu. Bạn có thể kiểm tra thêm chi tiết trong tab Bản đồ hoặc Lịch trình nhé!';
      }
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = chatInput.value.trim();
        chatInput.value = '';
        sendQuery(msg);
      });
    }

    quickQueries.forEach(btn => {
      btn.addEventListener('click', () => {
        sendQuery(btn.textContent.trim());
      });
    });
  }

  // Initialize
  loadTrip();
});
