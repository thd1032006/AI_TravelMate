/**
 * AI TravelMate - Trip Detail & Management Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  const { element, feedback, withPlace, estimatedTotal, planDays, attachRevision } = window.TravelItinerary;
  let currentTrip = null;
  let activeDayIndex = 0;
  let mapInstance = null;
  let mapMarkers = [];
  let revisionEditor;
  let savingActivities = false;
  let revisionPending = false;
  let ownerId;
  const tripStatus = document.getElementById('trip-itinerary-status');
  const isOwner = () => ownerId != null && String(API.auth.getCurrentUser()?.id) === String(ownerId);

  // Parse Trip ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const rawId = urlParams.get('id');
  const tripId = /^\d+$/.test(rawId || '') && Number.isSafeInteger(Number(rawId)) ? Number(rawId) : null;

  const availableDays = () => planDays(currentTrip);

  function renderNotFound(title, desc) {
    const main = document.querySelector('main') || document.querySelector('.trip-content-layout') || document.querySelector('.trip-container');
    if (!main) return;
    main.innerHTML = `
      <div style="max-width: 600px; margin: 80px auto; text-align: center; padding: 48px 24px; background: var(--color-surface, #fff); border-radius: 16px; border: 1px solid var(--color-border, #e2e8f0); box-shadow: var(--shadow-sm);">
        <div style="font-size: 48px; margin-bottom: 16px;">🗺️</div>
        <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 8px; color: var(--color-text-main, #0f172a);">${title}</h2>
        <p style="color: var(--color-text-secondary, #64748b); margin-bottom: 24px; line-height: 1.6;">${desc}</p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a href="/my-trips.html" class="btn btn-primary" style="padding: 10px 20px; border-radius: 8px; font-weight: 600; text-decoration: none;">Chuyến đi của tôi</a>
          <a href="/planner.html" class="btn btn-secondary" style="padding: 10px 20px; border-radius: 8px; font-weight: 600; text-decoration: none;">Tạo chuyến đi mới</a>
        </div>
      </div>
    `;
  }

  // 1. Fetch Trip Data
  async function loadTrip() {
    if (!tripId) {
      renderNotFound('Không có mã chuyến đi', 'Vui lòng chọn một chuyến đi từ danh sách chuyến đi của bạn để xem chi tiết.');
      return;
    }

    try {
      currentTrip = await API.trips.getById(tripId);
      if (!currentTrip) throw new Error('Không tìm thấy chuyến đi');
      ownerId = currentTrip.user_id ?? (currentTrip.isOwner ? API.auth.getCurrentUser()?.id : null);
      for (const id of ['toggle-share-btn', 'duplicate-trip-btn', 'add-activity-btn', 'add-activity-btn-inline',
        'open-add-expense-modal-btn', 'trip-revision']) {
        const control = document.getElementById(id);
        if (control && !isOwner()) control.style.display = 'none';
      }
      
      initTripHeader();
      initOverview();
      initDaysPillsBar();
      renderSplitActivities();
      initBudget();
      setupTabs();
      setupModals();
      setupRevisions();
      setupAICompanion();
      setTimeout(initMap, 250);
    } catch (err) {
      console.error('Không thể tải chuyến đi:', err);
      renderNotFound('Không tìm thấy chuyến đi', 'Chuyến đi không tồn tại, đã bị xóa hoặc bạn không có quyền xem thông tin chuyến đi này.');
    }
  }

  // 2. Initialize Header & Meta
  function initTripHeader() {
    document.title = `${currentTrip.title} - AI TravelMate`;
    document.getElementById('breadcrumb-title').textContent = currentTrip.title;
    document.getElementById('trip-header-title').textContent = currentTrip.title;
    document.getElementById('trip-meta-dest').textContent = currentTrip.destination;
    
    if (currentTrip.coverImage) {
      document.getElementById('trip-hero-banner').style.backgroundImage = `url(${JSON.stringify(imageUrl(currentTrip.coverImage))})`;
    }

    const sDate = currentTrip.startDate;
    const eDate = currentTrip.endDate;
    const dates = [...new Set([sDate, eDate].filter(Boolean))].map(window.formatDateVN).join(' – ');
    const dayCount = availableDays().length;
    document.getElementById('trip-meta-dates').textContent = [dates, `${dayCount} ngày`].filter(Boolean).join(' · ');
    document.getElementById('trip-meta-travelers').textContent = `${currentTrip.participants || 2} người tham gia`;
    document.getElementById('trip-meta-budget').textContent = `Ngân sách: ${window.formatVND(currentTrip.totalBudget)}`;
    
    document.getElementById('trip-pace-badge').textContent = `Nhịp độ: ${currentTrip.travelPace || 'Cân bằng'}`;

    // Visibility toggle button
    const shareBtn = document.getElementById('toggle-share-btn');
    updateVisibilityUI(currentTrip.isPublic);

    if (shareBtn && isOwner()) {
      shareBtn.addEventListener('click', async () => {
        const nextState = !currentTrip.isPublic;
        shareBtn.disabled = true;
        try {
          await API.trips.share(currentTrip.id, nextState);
          currentTrip.isPublic = nextState;
          updateVisibilityUI(nextState);
          window.toast.success(nextState ? 'Chuyến đi đã được chuyển sang chế độ Công khai (Public)!' : 'Chuyến đi đã chuyển sang chế độ Riêng tư (Private).');
        } catch (error) {
          window.toast.error(error.message || 'Chưa thể cập nhật chế độ hiển thị.');
        } finally {
          shareBtn.disabled = false;
        }
      });
    }

    // Duplicate trip button
    const dupBtn = document.getElementById('duplicate-trip-btn');
    if (dupBtn && isOwner()) {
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
      const route = [currentTrip.startingLocation, currentTrip.destination].filter(Boolean).join(' → ');
      const details = [route, currentTrip.participants ? `${currentTrip.participants} người` : '',
        currentTrip.totalBudget != null ? `Ngân sách ${window.formatVND(currentTrip.totalBudget)} cho cả đoàn` : ''];
      descEl.textContent = details.filter(Boolean).join(' · ');
    }

    if (highlightsEl) {
      const interests = currentTrip.interests || [];
      highlightsEl.replaceChildren(...interests.map(interest => element('span', interest, 'badge badge-primary')));
    }

    if (notesEl) {
      const settings = currentTrip.settings || {};
      notesEl.textContent = [
        currentTrip.notes,
        settings.mustVisit?.length ? `Điểm muốn ghé: ${[].concat(settings.mustVisit).join(', ')}` : '',
        settings.avoid?.length ? `Điều cần tránh: ${[].concat(settings.avoid).join(', ')}` : '',
        ...(settings.assumptions || [])
      ].filter(Boolean).join(' · ') || 'Chưa có ghi chú.';
    }
  }

  // ── Palette màu nhận diện ngày (Giống ảnh 6) ──
  const DAY_COLORS = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#6366f1', '#14b8a6'];

  // Bảng tra cứu tọa độ mặc định các danh thắng nổi tiếng tại Việt Nam
  const VIETNAM_GEO_COORDS = {
    // Đà Lạt
    'Hồ Xuân Hương': [11.9404, 108.4583],
    'Quảng trường Lâm Viên': [11.9366, 108.4452],
    'Ga Đà Lạt': [11.9416, 108.4549],
    'Dinh 3 Bảo Đại': [11.9300, 108.4285],
    'Thác Datanla': [11.9022, 108.4489],
    'Đồi Chè Cầu Đất': [11.8569, 108.5524],
    'Đỉnh Langbiang': [12.0441, 108.4385],
    'Chợ Đêm Đà Lạt': [11.9423, 108.4373],
    'Thiền Viện Trúc Lâm': [11.9056, 108.4357],
    'Chùa Linh Phước': [11.9463, 108.4984],
    'Khách sạn Colline': [11.9428, 108.4365],
    'Vườn hoa thành phố': [11.9497, 108.4502],
    'Đà Lạt': [11.9404, 108.4583],

    // Hồ Chí Minh
    'Bến sông Bạch Đằng': [10.7744, 106.7063],
    'Nhà thờ Đức Bà': [10.7798, 106.6990],
    'Bưu điện Trung tâm': [10.7798, 106.7000],
    'Dinh Độc Lập': [10.7770, 106.6953],
    'Phố đi bộ Nguyễn Huệ': [10.7735, 106.7038],
    'Chợ Bến Thành': [10.7725, 106.6980],
    'Bảo tàng Chứng tích Chiến tranh': [10.7794, 106.6924],
    'Landmark 81': [10.7950, 106.7219],
    'Phố Tây Bùi Viện': [10.7674, 106.6936],
    'Hồ Chí Minh': [10.7769, 106.7009],
    'TP. Hồ Chí Minh': [10.7769, 106.7009],

    // Hà Nội
    'Hồ Hoàn Kiếm': [21.0285, 105.8542],
    'Lăng Bác': [21.0368, 105.8347],
    'Văn Miếu Quốc Tử Giám': [21.0283, 105.8355],
    'Phố Cổ Hà Nội': [21.0340, 105.8500],
    'Chùa Trấn Quốc': [21.0478, 105.8368],
    'Hà Nội': [21.0285, 105.8542],

    // Đà Nẵng & Hội An
    'Cầu Rồng': [16.0610, 108.2274],
    'Bà Nà Hills': [15.9988, 107.9961],
    'Biển Mỹ Khê': [16.0592, 108.2464],
    'Bán đảo Sơn Trà': [16.1189, 108.2778],
    'Phố cổ Hội An': [15.8801, 108.3380],
    'Đà Nẵng': [16.0544, 108.2022],
    'Hội An': [15.8801, 108.3380]
  };
  const nameKey = value => String(value || '').trim().toLocaleLowerCase('vi');
  const knownLocations = new Map(Object.entries(VIETNAM_GEO_COORDS).map(([name, point]) => [nameKey(name), point]));
  const formerNames = {
    'Khách sạn Colline Đà Lạt': 'Khách sạn Colline',
    'Đồi Chè Cầu Đất Panorama': 'Đồi Chè Cầu Đất',
    'Khu du lịch Thác Datanla': 'Thác Datanla',
    'Núi Langbiang': 'Đỉnh Langbiang',
    'Bãi biển Mỹ Khê': 'Biển Mỹ Khê'
  };
  for (const [name, currentName] of Object.entries(formerNames)) {
    knownLocations.set(nameKey(name), VIETNAM_GEO_COORDS[currentName]);
  }

  const defaultImage = 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=200&q=80';
  function imageUrl(value) {
    if (value) {
      try {
        const url = new URL(value, window.location.origin);
        if (['https:', 'http:'].includes(url.protocol)) return url.href;
      } catch {}
    }
    return defaultImage;
  }

  function activityImage(activity, className) {
    const image = element('img', null, className);
    image.src = imageUrl(activity.imageUrl);
    image.alt = '';
    image.loading = 'lazy';
    image.addEventListener('error', () => { if (image.src !== defaultImage) image.src = defaultImage; }, { once: true });
    return image;
  }

  function coordinates(lat, lng) {
    const pair = [Number(lat), Number(lng)];
    return lat != null && lng != null && lat !== '' && lng !== '' &&
      Math.abs(pair[0]) <= 90 && Math.abs(pair[1]) <= 180 ? pair : null;
  }

  function resolveCoords(activity) {
    return coordinates(activity.lat ?? activity.latitude, activity.lng ?? activity.longitude)
      || knownLocations.get(nameKey(activity.place)) || null;
  }

  // 4. Days Selector Pills (Horizontal Bar)
  function initDaysPillsBar() {
    const pillsContainer = document.getElementById('itinerary-day-pills-bar');
    const mapDaysNav = document.getElementById('map-quick-days-nav');
    const mapFilter = document.getElementById('map-day-filter');
    const days = availableDays();
    
    if (!pillsContainer) return;

    let html = `
      <button type="button" class="day-pill-btn ${activeDayIndex === 'all' ? 'active' : ''}" data-day="all">
        <span>Tất cả</span>
      </button>
    `;

    let mapNavHtml = `
      <button type="button" class="map-day-tab ${activeDayIndex === 'all' ? 'active' : ''}" data-day="all">Tất cả</button>
    `;

    days.forEach((d, idx) => {
      const color = DAY_COLORS[idx % DAY_COLORS.length];
      const dayNumber = Number(d.day) || idx + 1;
      const isAct = (activeDayIndex === idx);
      const dateStr = d.date ? window.formatDateVN(d.date).slice(0, 5) : '';

      html += `
        <button type="button" class="day-pill-btn ${isAct ? 'active' : ''}" data-day="${idx}">
          <span class="day-pill-dot" style="background:${color};"></span>
          <span>Ngày ${dayNumber} ${dateStr}</span>
        </button>
      `;

      mapNavHtml += `
        <button type="button" class="map-day-tab ${isAct ? 'active' : ''}" data-day="${idx}" style="${isAct ? 'background:'+color+';border-color:'+color : ''}">${dayNumber}</button>
      `;
    });

    pillsContainer.innerHTML = html;
    if (mapDaysNav) mapDaysNav.innerHTML = mapNavHtml;

    for (const group of [pillsContainer, mapDaysNav]) {
      group?.querySelectorAll('button[data-day]').forEach(button => {
        button.addEventListener('click', () => window.viewDayOnMap(button.dataset.day === 'all' ? 'all' : Number(button.dataset.day)));
      });
    }
    if (mapFilter) {
      mapFilter.replaceChildren(new Option('Tất cả các ngày', 'all'),
        ...days.map((day, index) => new Option(`Ngày ${day.day || index + 1}`, String(index))));
      mapFilter.value = String(activeDayIndex);
    }

    // Populate day select in "Add activity" modal
    const actDaySelect = document.getElementById('act-day-select');
    if (actDaySelect) {
      actDaySelect.replaceChildren(...days.map((day, index) => {
        const option = element('option', `Ngày ${day.day || index + 1} (${window.formatDateVN(day.date)})`);
        option.value = String(index);
        return option;
      }));
    }
    revisionEditor?.setDay(days[activeDayIndex]?.day || 1);
  }

  // ── Tiện ích đo khoảng cách và phát hiện trùng lặp lịch trình ──
  function haversineDistance(p1, p2) {
    if (!p1 || !p2) return null;
    const R = 6371; // Earth radius in km
    const dLat = (p2[0] - p1[0]) * Math.PI / 180;
    const dLng = (p2[1] - p1[1]) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(p1[0] * Math.PI / 180) * Math.cos(p2[0] * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function travelEstimate(distKm) {
    if (!distKm || distKm <= 0.05) return null;
    const mins = Math.max(5, Math.round((distKm / 35) * 60) + 5);
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    const timeText = hours > 0 ? `${hours} giờ ${remMins > 0 ? `${remMins} phút` : ''}` : `${mins} phút`;
    const kmText = distKm < 1 ? `${Math.round(distKm * 1000)} m` : `~${distKm.toFixed(1).replace('.', ',')} km`;
    return `🚗 ${kmText} · ${timeText} di chuyển`;
  }

  function parseMinutes(t) {
    if (!t) return null;
    const m = /^(\d{1,2}):(\d{2})/.exec(String(t).trim());
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null;
  }

  function detectConflicts(activities = []) {
    const timeConflicts = new Set();
    const placeConflicts = new Set();
    const warnings = [];

    for (let i = 0; i < activities.length; i++) {
      const a = activities[i];
      const aTimes = String(a.time || '').split(/\s*[-–]\s*/);
      const aStart = a.start_time ? parseMinutes(a.start_time) : parseMinutes(aTimes[0]);
      const aEnd = a.end_time ? parseMinutes(a.end_time) : (aTimes[1] ? parseMinutes(aTimes[1]) : (aStart != null ? aStart + 60 : null));
      const aPlaceNorm = (a.place || a.title || '').trim().toLowerCase();

      for (let j = i + 1; j < activities.length; j++) {
        const b = activities[j];
        const bTimes = String(b.time || '').split(/\s*[-–]\s*/);
        const bStart = b.start_time ? parseMinutes(b.start_time) : parseMinutes(bTimes[0]);
        const bEnd = b.end_time ? parseMinutes(b.end_time) : (bTimes[1] ? parseMinutes(bTimes[1]) : (bStart != null ? bStart + 60 : null));
        const bPlaceNorm = (b.place || b.title || '').trim().toLowerCase();

        // 1. Kiểm tra trùng thời gian (Overlap)
        if (aStart != null && aEnd != null && bStart != null && bEnd != null) {
          if (aStart < bEnd && bStart < aEnd) {
            timeConflicts.add(i);
            timeConflicts.add(j);
            warnings.push(`Trùng khung giờ giữa "${a.place || a.title}" và "${b.place || b.title}" (${a.time || a.start_time} & ${b.time || b.start_time}).`);
          }
        }

        // 2. Kiểm tra trùng địa điểm lặp lại trong ngày
        if (aPlaceNorm && bPlaceNorm && aPlaceNorm === bPlaceNorm) {
          placeConflicts.add(i);
          placeConflicts.add(j);
          warnings.push(`Địa điểm "${a.place || a.title}" bị trùng lặp nhiều lần trong cùng một ngày.`);
        }
      }
    }
    return { timeConflicts, placeConflicts, warnings: [...new Set(warnings)] };
  }

  // 5. Render Split Activities (Timeline cột trái)
  function renderSplitActivities() {
    const container = document.getElementById('split-activities-container');
    if (!container) return;

    const days = availableDays();
    let daysToRender = [];
    if (activeDayIndex === 'all') {
      daysToRender = days.map((d, idx) => ({ day: d, originalIdx: idx }));
    } else {
      const d = days[activeDayIndex];
      if (d) daysToRender = [{ day: d, originalIdx: activeDayIndex }];
    }

    if (daysToRender.length === 0) {
      container.replaceChildren(element('p', 'Chưa có lịch trình cho chuyến đi này.', 'empty-activities-notice'));
      return;
    }

    container.replaceChildren(...daysToRender.map(({ day, originalIdx }) => {
      const color = DAY_COLORS[originalIdx % DAY_COLORS.length];
      const activities = day.activities || [];
      const conflicts = detectConflicts(activities);
      const section = element('section', null, 'itinerary-day-section');
      section.id = `day-section-${originalIdx}`;
      section.style.marginBottom = '20px';

      const header = element('div', null, 'itinerary-day-header-bar');
      const title = element('div', null, 'itinerary-day-title-box');
      const dot = element('span', null, 'day-pill-dot');
      dot.style.background = color;
      title.append(dot, element('h3', `Ngày ${day.day || originalIdx + 1} · ${day.title || currentTrip.destination}`));
      const viewMap = element('button', 'Xem ngày này trên bản đồ ↗', 'btn-view-day-map');
      viewMap.type = 'button';
      viewMap.disabled = !activities.some(activity => resolveCoords(activity));
      viewMap.addEventListener('click', () => window.viewDayOnMap(originalIdx));
      header.append(title, viewMap);

      const list = element('div', null, 'day-activities-list');

      // Cảnh báo trùng thời gian / địa điểm trong ngày (giống ảnh 5 của Gody)
      if (conflicts.warnings.length > 0) {
        const alertBox = element('div', null, 'day-conflict-alert');
        alertBox.innerHTML = `
          <span style="font-size:20px;line-height:1;">⚠️</span>
          <div style="flex:1;">
            <strong style="display:block;margin-bottom:4px;font-size:13px;">Cảnh báo lịch trình Ngày ${day.day || originalIdx + 1}:</strong>
            <ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.5;">
              ${conflicts.warnings.map(w => `<li>${w}</li>`).join('')}
            </ul>
          </div>
        `;
        list.append(alertBox);
      }

      if (!activities.length) list.append(element('p', 'Ngày này chưa có hoạt động. Bấm "+ Thêm hoạt động" bên dưới để chọn điểm đến.', 'empty-activities-notice'));

      activities.forEach((activity, activityIndex) => {
        // Connector hiển thị khoảng cách và thời gian di chuyển giữa 2 điểm liên tiếp
        if (activityIndex > 0) {
          const prevCoord = resolveCoords(activities[activityIndex - 1]);
          const currCoord = resolveCoords(activity);
          if (prevCoord && currCoord) {
            const dist = haversineDistance(prevCoord, currCoord);
            const est = travelEstimate(dist);
            if (est) {
              const conn = element('div', est, 'activity-travel-connector');
              list.append(conn);
            }
          }
        }

        const card = element('div', null, 'activity-row-card');
        card.id = `act-card-${originalIdx}-${activityIndex}`;

        // Đánh dấu thẻ bị trùng lặp
        const isTimeConflict = conflicts.timeConflicts.has(activityIndex);
        const isPlaceConflict = conflicts.placeConflicts.has(activityIndex);
        if (isTimeConflict || isPlaceConflict) {
          card.classList.add('has-conflict');
        }

        const thumb = element('div');
        thumb.style.cssText = 'position:relative;width:80px;height:64px;flex-shrink:0;';
        const number = element('span', String(activityIndex + 1), 'activity-number-badge');
        number.style.background = color;
        thumb.append(activityImage(activity, 'activity-row-thumb'), number);

        const info = element('div', null, 'activity-row-info');
        const cost = activity.costUnknown || activity.estimatedCost == null
          ? 'Chi phí chưa xác nhận' : `Ước tính ${window.formatVND(activity.estimatedCost)}`;
        
        // Thời gian và badge cảnh báo
        const timeRow = element('div', null, 'activity-row-time');
        timeRow.append(element('span', `⏰ ${activity.time || activity.start_time || 'Chưa định giờ'}`));
        if (isTimeConflict) {
          timeRow.append(element('span', '⚠️ Trùng giờ', 'conflict-badge'));
        }
        if (isPlaceConflict) {
          timeRow.append(element('span', '⚠️ Trùng điểm', 'conflict-badge'));
        }
        info.append(timeRow);

        // Tên địa điểm
        info.append(element('div', activity.place || activity.title || 'Hoạt động', 'activity-row-title'));

        // Địa chỉ nếu có
        if (activity.address) {
          info.append(element('div', `📍 ${activity.address}`, 'activity-row-address'));
        }

        if (activity.description) info.append(element('div', activity.description, 'activity-row-desc'));
        if (activity.reason) info.append(element('div', `💡 ${activity.reason}`, 'activity-row-reason'));
        if (activity.tips) info.append(element('div', `✨ Mẹo: ${activity.tips}`, 'activity-row-tips'));
        
        info.append(element('div', [cost, activity.transport].filter(Boolean).join(' · '), 'activity-row-meta'));

        // Actions: Xem bản đồ, Sửa, Đổi thứ tự, Xóa
        const actions = element('div', null, 'itinerary-preview-actions');
        if (resolveCoords(activity)) {
          const map = element('button', '📍', 'btn btn-ghost btn-xs act-btn-focus');
          map.type = 'button';
          map.setAttribute('aria-label', 'Xem vị trí trên bản đồ');
          map.title = 'Xem vị trí trên bản đồ';
          map.addEventListener('click', () => window.focusOnMapPoint(originalIdx, activityIndex));
          actions.append(map);
          card.addEventListener('click', event => {
            if (!event.target.closest('button, a')) window.focusOnMapPoint(originalIdx, activityIndex);
          });
        }
        if (isOwner()) {
          // Sửa hoạt động
          const edit = element('button', '✏️', 'btn btn-ghost btn-xs act-btn-edit');
          edit.type = 'button';
          edit.setAttribute('aria-label', `Sửa ${activity.place || 'hoạt động'}`);
          edit.title = 'Chỉnh sửa hoạt động';
          edit.addEventListener('click', () => openEditActivity(originalIdx, activityIndex));
          actions.append(edit);

          // Đổi thứ tự Lên
          if (activityIndex > 0) {
            const up = element('button', '▲', 'btn btn-ghost btn-xs act-btn-move');
            up.type = 'button';
            up.title = 'Đẩy lên trước';
            up.addEventListener('click', () => moveActivity(originalIdx, activityIndex, -1));
            actions.append(up);
          }

          // Đổi thứ tự Xuống
          if (activityIndex < activities.length - 1) {
            const down = element('button', '▼', 'btn btn-ghost btn-xs act-btn-move');
            down.type = 'button';
            down.title = 'Đẩy xuống sau';
            down.addEventListener('click', () => moveActivity(originalIdx, activityIndex, 1));
            actions.append(down);
          }

          // Xóa hoạt động
          const remove = element('button', '✕', 'btn btn-ghost btn-xs act-btn-delete');
          remove.type = 'button';
          remove.setAttribute('aria-label', `Xóa ${activity.place || 'hoạt động'}`);
          remove.title = 'Xóa hoạt động này';
          remove.addEventListener('click', () => deleteActivity(originalIdx, activityIndex));
          actions.append(remove);
        }
        card.append(thumb, info, actions);
        list.append(card);
      });
      section.append(header, list);
      return section;
    }));
  }

  async function moveActivity(dayIndex, activityIndex, direction) {
    if (!isOwner() || savingActivities || revisionPending) return;
    const targetIndex = activityIndex + direction;
    const baseDays = availableDays();
    const day = baseDays[dayIndex];
    if (!day || targetIndex < 0 || targetIndex >= day.activities.length) return;
    
    const acts = [...day.activities];
    const temp = acts[activityIndex];
    acts[activityIndex] = acts[targetIndex];
    acts[targetIndex] = temp;

    const days = baseDays.map((d, idx) => idx === dayIndex ? { ...d, activities: acts } : d);
    try {
      await saveActivities(days, currentTrip.daysVersion);
      feedback(tripStatus, 'Đã cập nhật thứ tự hoạt động.');
    } catch (err) {
      feedback(tripStatus, err.message || 'Chưa đổi được thứ tự.', true);
    }
  }

  async function saveActivities(days, expectedDaysVersion, settings) {
    if (!isOwner()) throw new Error('Chỉ chủ sở hữu mới có thể lưu thay đổi.');
    if (savingActivities) throw new Error('Chuyến đi đang được lưu.');
    savingActivities = true;
    try {
      const response = await API.trips.update(tripId, { days, expectedDaysVersion, settings });
      if (!response.success) throw new Error(response.error || 'Chưa lưu được chuyến đi.');
      currentTrip.days = days;
      currentTrip.daysVersion = response.data?.daysVersion;
      if (settings) currentTrip.settings = settings;
      refreshItinerary();
    } finally {
      savingActivities = false;
    }
  }

  function refreshItinerary() {
    renderSplitActivities();
    initDaysPillsBar();
    renderMapMarkers(activeDayIndex);
    initBudget();
    initOverview();
    document.getElementById('trip-revision').hidden = !currentTrip.days?.length;
  }

  async function deleteActivity(dayIndex, activityIndex) {
    if (!isOwner() || savingActivities || revisionPending || !confirm('Bạn muốn xóa hoạt động này khỏi chuyến đi?')) return;
    const days = currentTrip.days.map((day, index) => index === dayIndex
      ? { ...day, activities: day.activities.filter((_, index) => index !== activityIndex) } : day);
    try {
      await saveActivities(days, currentTrip.daysVersion);
      revisionEditor?.cancelChange();
      feedback(tripStatus, 'Đã lưu lịch trình sau khi xóa hoạt động.');
    } catch (error) {
      feedback(tripStatus, error.message || 'Chưa xóa được hoạt động.', true);
    }
  }

  function setupRevisions() {
    if (!isOwner()) return;
    const container = document.getElementById('trip-revision');
    container.hidden = !currentTrip.days?.length;
    revisionEditor = attachRevision(container, {
      tripId,
      getPlan: () => currentTrip,
      async apply(updated) {
        const { budget, budgetUnit, mustVisit, avoid, transport, assumptions, budgetSuggestions, revision } = updated;
        await saveActivities(updated.days, revision.baseDaysVersion,
          { ...currentTrip.settings, budget, budgetUnit, mustVisit, avoid, transport, assumptions, budgetSuggestions });
        feedback(tripStatus, 'Đã lưu phần lịch trình vừa điều chỉnh.');
      },
      onBusy(value) { revisionPending = value; }
    });
    revisionEditor.setDay(currentTrip.days?.[activeDayIndex]?.day || 1);
  }

  // 6. Interactive Leaflet / Google Maps
  let mapPolylines = [];

  function initMap() {
    if (mapInstance) return;

    const mapEl = document.getElementById('itinerary-split-map');
    if (!mapEl || typeof L === 'undefined') return;

    const knownCenter = coordinates(currentTrip.dest_lat, currentTrip.dest_lng)
      || resolveCoords({ place: currentTrip.destination });

    mapInstance = L.map('itinerary-split-map', {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView(knownCenter || [16, 106], knownCenter ? 12 : 6);

    // Tích hợp Google Maps Tile Layer Roadmap (lyrs=m) hỗ trợ tiếng Việt
    const googleRoadmap = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 20,
      attribution: 'Google Maps'
    });

    googleRoadmap.addTo(mapInstance);

    // Render markers ban đầu
    renderMapMarkers(activeDayIndex);

    // Tự động invalidate size khi render xong
    setTimeout(() => {
      if (mapInstance) mapInstance.invalidateSize();
    }, 250);
  }

  function renderMapMarkers(selectedDay) {
    if (!mapInstance) return;

    // Clear old markers & polylines
    mapMarkers.forEach(m => mapInstance.removeLayer(m));
    mapMarkers = [];
    mapPolylines.forEach(p => mapInstance.removeLayer(p));
    mapPolylines = [];

    const bounds = [];
    const days = currentTrip.days || [];
    days.forEach((day, dIdx) => {
      if (selectedDay !== 'all' && selectedDay !== dIdx) return;

      const color = DAY_COLORS[dIdx % DAY_COLORS.length];
      const activities = day.activities || [];
      const dayRoutePoints = [];

      activities.forEach((act, actIdx) => {
        const point = resolveCoords(act);
        if (!point) return;
        bounds.push(point);
        dayRoutePoints.push(point);

        // Tạo custom icon tròn số thứ tự
        const markerIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div class="custom-map-number-marker" style="background:${color};" id="map-marker-${dIdx}-${actIdx}">
              ${selectedDay === 'all' ? ((Number(day.day) || dIdx + 1) + '.' + (actIdx + 1)) : (actIdx + 1)}
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -18]
        });

        const marker = L.marker(point, { icon: markerIcon }).addTo(mapInstance);

        const popup = element('div', null, 'itinerary-map-popup');
        popup.append(activityImage(act, 'itinerary-map-popup-image'),
          element('strong', act.place || 'Hoạt động'));
        if (act.time) popup.append(element('div', act.time));
        if (act.description) popup.append(element('div', act.description));
        marker.bindPopup(popup);

        marker.on('click', () => {
          // Highlight card tương ứng ở bên trái
          document.querySelectorAll('.activity-row-card').forEach(c => c.classList.remove('highlighted'));
          const card = document.getElementById(`act-card-${dIdx}-${actIdx}`);
          if (card) {
            card.classList.add('highlighted');
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });

        mapMarkers.push(marker);
      });

      // Vẽ đường polyline lộ trình nối các điểm trong ngày
      if (dayRoutePoints.length > 1) {
        const polyline = L.polyline(dayRoutePoints, {
          color: color,
          weight: 4.5,
          opacity: 0.85,
          smoothFactor: 1
        }).addTo(mapInstance);
        mapPolylines.push(polyline);
      }
    });

    if (bounds.length > 0) {
      mapInstance.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    }
  }

  // Tiện ích tương tác giữa Timeline và Bản đồ
  window.focusOnMapPoint = function(dIdx, actIdx) {
    const days = currentTrip.days || [];
    const day = days[dIdx];
    if (!day || !day.activities || !day.activities[actIdx]) return;

    const point = resolveCoords(day.activities[actIdx]);
    if (mapInstance && point) {
      mapInstance.flyTo(point, 15, { duration: 1.2 });
      
      // Mở popup tương ứng
      const targetMarker = mapMarkers.find(m => {
        const latLng = m.getLatLng();
        return Math.abs(latLng.lat - point[0]) < 0.0001 && Math.abs(latLng.lng - point[1]) < 0.0001;
      });
      if (targetMarker) {
        setTimeout(() => targetMarker.openPopup(), 1200);
      }
    }

    // Highlight card
    document.querySelectorAll('.activity-row-card').forEach(c => c.classList.remove('highlighted'));
    const card = document.getElementById(`act-card-${dIdx}-${actIdx}`);
    if (card) card.classList.add('highlighted');
  };

  window.viewDayOnMap = function(dIdx) {
    activeDayIndex = dIdx;
    
    // Đồng bộ nút pills
    const pillsContainer = document.getElementById('itinerary-day-pills-bar');
    if (pillsContainer) {
      pillsContainer.querySelectorAll('.day-pill-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.day === String(dIdx));
      });
    }

    const mapDaysNav = document.getElementById('map-quick-days-nav');
    if (mapDaysNav) {
      mapDaysNav.querySelectorAll('.map-day-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.day === String(dIdx));
      });
    }

    renderSplitActivities();
    renderMapMarkers(dIdx);
    const filter = document.getElementById('map-day-filter');
    if (filter) filter.value = String(dIdx);
    revisionEditor?.setDay(currentTrip.days?.[dIdx]?.day || 1);
  };

  // 7. Budget & Expenses Logic
  function initBudget() {
    const total = Number(currentTrip.totalBudget) || 0;
    const expenses = currentTrip.expenses || [];
    const spent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const remain = total - spent;
    const percent = total ? Math.min(100, Math.round((spent / total) * 100)) : 0;

    document.getElementById('budget-stat-total').textContent = window.formatVND(total);
    document.getElementById('budget-stat-estimated').textContent = window.formatVND(estimatedTotal(currentTrip.days || []));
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

    tableBody.replaceChildren(...expenses.map(expense => {
      const row = element('tr');
      const category = element('td');
      category.append(element('span', expense.category, 'badge'));
      const action = element('td');
      if (isOwner()) {
        const remove = element('button', 'Xóa', 'btn btn-ghost btn-xs');
        remove.type = 'button';
        remove.addEventListener('click', () => deleteExpense(expense.id));
        action.append(remove);
      }
      row.append(element('td', window.formatDateVN(expense.date)), category,
        element('td', expense.description || expense.note || 'Chi phí chuyến đi'),
        element('td', window.formatVND(expense.amount)), action);
      return row;
    }));
  }

  async function deleteExpense(expId) {
    if (!isOwner() || !confirm('Xóa khoản chi này?')) return;
    try {
      await API.trips.deleteExpense(currentTrip.id, expId);
      currentTrip.expenses = currentTrip.expenses.filter(e => e.id !== expId);
      initBudget();
      window.toast.success('Đã xóa khoản chi');
    } catch (error) {
      window.toast.error(error.message || 'Chưa xóa được khoản chi.');
    }
  }

  // 8. Tabs Switching
  function setupTabs() {
    const tabBtns = document.querySelectorAll('.trip-tab-btn');
    const tabPanes = document.querySelectorAll('.trip-tab-pane');
    const map = document.getElementById('itinerary-split-map');
    const mapHome = map.parentElement;
    const mapNext = map.nextElementSibling;
    const fullMap = document.getElementById('trip-leaflet-map');
    const filter = document.getElementById('map-day-filter');
    filter.addEventListener('change', () => window.viewDayOnMap(filter.value === 'all' ? 'all' : Number(filter.value)));

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetId = btn.dataset.tab;
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.add('active');

        // Khi mở lại tab lịch trình hoặc bản đồ, resize map
        if (targetId === 'tab-itinerary' || targetId === 'tab-map') {
          if (targetId === 'tab-map' && map.parentElement !== fullMap) fullMap.append(map);
          if (targetId === 'tab-itinerary' && map.parentElement !== mapHome) mapHome.insertBefore(map, mapNext);
          setTimeout(() => {
            if (mapInstance) mapInstance.invalidateSize();
          }, 150);
        }
      });
    });
  }

  let proposedPlace;

  function openActivity(dayIndex, activity) {
    const form = document.getElementById('add-activity-form');
    if (!form) return;
    form.reset();
    feedback(document.getElementById('activity-save-status'));
    proposedPlace = activity;
    const titleEl = document.getElementById('act-modal-title');
    if (titleEl) titleEl.textContent = 'Thêm hoạt động mới';
    document.getElementById('act-edit-index').value = '-1';
    document.getElementById('act-day-select').value = String(dayIndex);
    document.getElementById('act-lat').value = activity?.lat || activity?.latitude || '';
    document.getElementById('act-lng').value = activity?.lng || activity?.longitude || '';
    document.getElementById('act-place-id').value = activity?.place_id || activity?.placeId || '';
    document.getElementById('act-image-url').value = activity?.image_url || activity?.imageUrl || '';
    document.getElementById('act-start-time').value = '08:00';
    document.getElementById('act-end-time').value = '09:30';
    document.getElementById('act-no-end-time').checked = false;
    const endGroup = document.getElementById('act-end-time-wrapper');
    if (endGroup) endGroup.style.opacity = '1';
    document.getElementById('act-type').value = activity?.type || 'tham_quan';
    document.getElementById('act-transport').value = activity?.transport || 'Tự chọn';

    if (activity) {
      document.getElementById('act-place').value = activity.place || activity.title || '';
      document.getElementById('act-desc').value = activity.description || '';
      document.getElementById('act-address').value = activity.address || '';
      if (activity.estimatedCost != null) document.getElementById('act-cost').value = activity.estimatedCost;
    }
    window.modal.open('add-activity-modal');
    setTimeout(() => document.getElementById('act-place')?.focus(), 100);
  }

  function openEditActivity(dayIndex, actIndex) {
    const baseDays = availableDays();
    const day = baseDays[dayIndex];
    const activity = day?.activities?.[actIndex];
    if (!activity) return;

    const form = document.getElementById('add-activity-form');
    if (!form) return;
    form.reset();
    feedback(document.getElementById('activity-save-status'));
    const titleEl = document.getElementById('act-modal-title');
    if (titleEl) titleEl.textContent = `Chỉnh sửa: ${activity.place || activity.title || 'Hoạt động'}`;
    document.getElementById('act-edit-index').value = String(actIndex);
    document.getElementById('act-day-select').value = String(dayIndex);
    
    // Khung giờ
    const times = String(activity.time || '').split(/\s*[-–]\s*/);
    const startTime = activity.start_time || times[0] || '08:00';
    const endTime = activity.end_time || times[1] || '';
    document.getElementById('act-start-time').value = startTime.slice(0, 5);
    const endGroup = document.getElementById('act-end-time-wrapper');
    if (endTime) {
      document.getElementById('act-end-time').value = endTime.slice(0, 5);
      document.getElementById('act-no-end-time').checked = false;
      if (endGroup) endGroup.style.opacity = '1';
    } else {
      document.getElementById('act-end-time').value = '';
      document.getElementById('act-no-end-time').checked = true;
      if (endGroup) endGroup.style.opacity = '0.4';
    }

    document.getElementById('act-place').value = activity.place || activity.title || '';
    document.getElementById('act-type').value = activity.type || 'tham_quan';
    document.getElementById('act-address').value = activity.address || '';
    document.getElementById('act-desc').value = activity.description || '';
    document.getElementById('act-transport').value = activity.transport || '';
    document.getElementById('act-cost').value = activity.estimatedCost != null ? activity.estimatedCost : (activity.estimated_cost_vnd || '');
    document.getElementById('act-lat').value = activity.lat ?? activity.latitude ?? '';
    document.getElementById('act-lng').value = activity.lng ?? activity.longitude ?? '';
    document.getElementById('act-place-id').value = activity.place_id || activity.placeId || '';
    document.getElementById('act-image-url').value = activity.image_url || activity.imageUrl || '';

    window.modal.open('add-activity-modal');
    setTimeout(() => document.getElementById('act-place')?.focus(), 100);
  }

  // 9. Modals (Add Activity & Add Expense)
  function setupModals() {
    if (!isOwner()) return;
    // Add Activity buttons
    const addActBtns = [document.getElementById('add-activity-btn'), document.getElementById('add-activity-btn-inline')];
    addActBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => {
          if (!savingActivities && !revisionPending) openActivity(activeDayIndex === 'all' ? 0 : activeDayIndex);
        });
      }
    });

    // Checkbox toggle for "Chưa có thời gian kết thúc"
    const noEndTimeCb = document.getElementById('act-no-end-time');
    const endTimeWrapper = document.getElementById('act-end-time-wrapper');
    if (noEndTimeCb && endTimeWrapper) {
      noEndTimeCb.addEventListener('change', () => {
        endTimeWrapper.style.opacity = noEndTimeCb.checked ? '0.4' : '1';
        document.getElementById('act-end-time').disabled = noEndTimeCb.checked;
      });
    }

    // Gợi ý địa điểm Autocomplete từ candidate_places và định vị chuẩn trên Google Maps
    const actPlaceInput = document.getElementById('act-place');
    const actAutocompleteBox = document.getElementById('act-place-autocomplete');
    let searchTimeout = null;

    if (actPlaceInput && actAutocompleteBox) {
      actPlaceInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        const q = actPlaceInput.value.trim();
        if (q.length < 1) {
          actAutocompleteBox.style.display = 'none';
          return;
        }
        searchTimeout = setTimeout(async () => {
          try {
            const dest = currentTrip?.destination || '';
            const results = await API.places.search(q, dest, 8);
            if (!results.length) {
              actAutocompleteBox.style.display = 'none';
              return;
            }
            actAutocompleteBox.innerHTML = '';
            results.forEach(p => {
              const item = document.createElement('button');
              item.type = 'button';
              item.className = 'place-autocomplete-item';
              item.innerHTML = `
                <img src="${p.image_url || defaultImage}" alt="" class="place-autocomplete-thumb">
                <div class="place-autocomplete-info">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span class="place-autocomplete-name">${p.name}</span>
                    <span class="place-autocomplete-badge">${p.category === 'an_uong' ? 'Ăn uống' : p.category === 'ca_phe' ? 'Cà phê' : p.category === 'vui_choi' ? 'Vui chơi' : 'Tham quan'}</span>
                  </div>
                  <div class="place-autocomplete-meta">📍 ${p.address || p.destination_name} · ${p.avg_cost_vnd ? window.formatVND(p.avg_cost_vnd) : 'Miễn phí'}</div>
                </div>
              `;
              item.addEventListener('click', () => {
                actPlaceInput.value = p.name;
                document.getElementById('act-address').value = p.address || '';
                document.getElementById('act-lat').value = p.lat;
                document.getElementById('act-lng').value = p.lng;
                document.getElementById('act-place-id').value = p.place_id;
                document.getElementById('act-image-url').value = p.image_url || '';
                if (p.avg_cost_vnd) document.getElementById('act-cost').value = p.avg_cost_vnd;
                if (p.category) {
                  const typeSelect = document.getElementById('act-type');
                  if (typeSelect && [...typeSelect.options].some(o => o.value === p.category)) {
                    typeSelect.value = p.category;
                  }
                }
                actAutocompleteBox.style.display = 'none';

                // Tạm thời pan bản đồ đến địa điểm được chọn để người dùng thấy rõ vị trí
                if (mapInstance && p.lat && p.lng) {
                  mapInstance.setView([p.lat, p.lng], 15);
                  L.popup()
                    .setLatLng([p.lat, p.lng])
                    .setContent(`<strong>${p.name}</strong><br><small>${p.address || ''}</small>`)
                    .openOn(mapInstance);
                }
              });
              actAutocompleteBox.append(item);
            });
            actAutocompleteBox.style.display = 'block';
          } catch (err) {
            console.warn('Place autocomplete failed:', err);
          }
        }, 180);
      });

      document.addEventListener('click', (e) => {
        if (!actPlaceInput.contains(e.target) && !actAutocompleteBox.contains(e.target)) {
          actAutocompleteBox.style.display = 'none';
        }
      });
    }

    const actForm = document.getElementById('add-activity-form');
    if (actForm) {
      actForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (savingActivities || revisionPending || !isOwner()) return;
        const dayIdx = parseInt(document.getElementById('act-day-select').value, 10);
        const place = document.getElementById('act-place').value.trim();
        const status = document.getElementById('activity-save-status');
        const baseDays = availableDays();
        if (!place || !baseDays[dayIdx]) {
          feedback(status, 'Chọn ngày và nhập tên địa điểm để tiếp tục.', true);
          return;
        }

        const editIdx = parseInt(document.getElementById('act-edit-index').value, 10);
        const startTime = document.getElementById('act-start-time').value;
        const noEndTime = document.getElementById('act-no-end-time').checked;
        const endTime = noEndTime ? '' : document.getElementById('act-end-time').value;
        const timeDisplay = endTime ? `${startTime} - ${endTime}` : startTime;
        const costInput = document.getElementById('act-cost').value;
        const latVal = parseFloat(document.getElementById('act-lat').value);
        const lngVal = parseFloat(document.getElementById('act-lng').value);
        const placeIdVal = document.getElementById('act-place-id').value;
        const imageUrlVal = document.getElementById('act-image-url').value;
        const attached = proposedPlace?.place === place ? proposedPlace : null;

        const actPayload = {
          ...attached,
          place,
          title: place,
          time: timeDisplay,
          start_time: startTime,
          end_time: endTime || null,
          description: document.getElementById('act-desc').value.trim(),
          type: document.getElementById('act-type').value || 'tham_quan',
          estimatedCost: Number(costInput) || 0,
          estimated_cost_vnd: Number(costInput) || 0,
          costUnknown: costInput === '',
          transport: document.getElementById('act-transport').value.trim() || 'Tự chọn',
          address: document.getElementById('act-address').value.trim() || null,
          ...(Number.isFinite(latVal) && Number.isFinite(lngVal) ? { lat: latVal, lng: lngVal, latitude: latVal, longitude: lngVal } : {}),
          ...(placeIdVal ? { place_id: placeIdVal, placeId: placeIdVal } : {}),
          ...(imageUrlVal ? { image_url: imageUrlVal, imageUrl: imageUrlVal } : {})
        };

        let days;
        if (editIdx >= 0) {
          // Cập nhật hoạt động đang có
          days = baseDays.map((day, index) => index === dayIdx ? {
            ...day,
            activities: day.activities.map((act, aIdx) => aIdx === editIdx ? { ...act, ...actPayload } : act)
          } : day);
        } else {
          // Thêm mới vào danh sách
          days = baseDays.map((day, index) => index === dayIdx ? {
            ...day,
            activities: [...(day.activities || []), { ...actPayload, id: Date.now() }]
              .sort((a, b) => String(a.start_time || a.time || '').localeCompare(String(b.start_time || b.time || '')))
          } : day);
        }

        const submit = actForm.querySelector('button[type="submit"]');
        submit.disabled = true;
        feedback(status, 'Đang lưu hoạt động…');
        try {
          await saveActivities(days, currentTrip.daysVersion);
          window.modal.close('add-activity-modal');
          revisionEditor?.cancelChange();
          window.viewDayOnMap(dayIdx);

          // Kiểm tra và thông báo xung đột nếu có
          const checkDayActs = days[dayIdx]?.activities || [];
          const conflicts = detectConflicts(checkDayActs);
          if (conflicts.warnings.length > 0) {
            window.toast?.warning ? window.toast.warning(`Lưu ý: ${conflicts.warnings[0]}`) : alert(conflicts.warnings[0]);
          }

          feedback(tripStatus, editIdx >= 0
            ? `Đã cập nhật hoạt động "${place}" trong ngày ${days[dayIdx].day || dayIdx + 1}.`
            : `Đã thêm "${place}" vào ngày ${days[dayIdx].day || dayIdx + 1}.`);
        } catch (error) {
          feedback(status, error.message || 'Chưa lưu được hoạt động.', true);
        } finally {
          submit.disabled = false;
        }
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
          description: document.getElementById('exp-note').value.trim()
        };

        try {
          const res = await API.trips.addExpense(currentTrip.id, newExp);
          if (!currentTrip.expenses) currentTrip.expenses = [];
          currentTrip.expenses.push({ ...newExp, ...res.data });
          initBudget();
          window.modal.close('add-expense-modal');
          expForm.reset();
          window.toast.success('Đã ghi nhận khoản chi mới!');
        } catch (err) {
          window.toast.error(err.message || 'Chưa ghi nhận được khoản chi.');
        }
      });
    }
  }

  // 10. Mở cuộc trò chuyện chung của trợ lý
  function setupAICompanion() {
    const chatForm = document.getElementById('ai-chat-form');
    const chatInput = document.getElementById('ai-chat-input');
    const quickQueries = document.querySelectorAll('.ai-quick-query');

    function sendQuery(question) {
      if (!question) return;
      document.dispatchEvent(new CustomEvent('travel-assistant:open', {
        detail: { ...window.TravelTripDetail.getContext(), question, send: true }
      }));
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

  window.TravelTripDetail = {
    dayCount: () => availableDays().length,
    getContext: () => currentTrip ? {
      tripId: isOwner() ? tripId : undefined,
      destination: currentTrip.destination,
      destinationId: currentTrip.destinationId ?? currentTrip.destination_id,
      startDate: currentTrip.startDate,
      endDate: currentTrip.endDate
    } : {},
    addPlace(place, day = 1) {
      if (!isOwner() || savingActivities || revisionPending) return false;
      try {
        const baseDays = availableDays();
        const days = withPlace(baseDays, place, day);
        if (days === baseDays) {
          feedback(tripStatus, `${place.name} đã có trong ngày ${day}.`);
          return true;
        }
        const dayIndex = days.findIndex((item, index) => Number(item.day || index + 1) === Number(day));
        const activity = days[dayIndex].activities.find(item => item.place === place.name.trim());
        openActivity(dayIndex, activity);
        return true;
      } catch (error) {
        feedback(tripStatus, error.message, true);
        return false;
      }
    },
    previewRevision(updated) {
      if (!isOwner() || !revisionEditor || savingActivities || revisionPending) return false;
      if (updated?.revision?.baseDaysVersion !== currentTrip.daysVersion) {
        feedback(tripStatus, 'Lịch trình đã thay đổi. Hãy tải lại để xem bản mới nhất.', true);
        return false;
      }
      document.querySelector('[data-tab="tab-itinerary"]')?.click();
      revisionEditor.preview(updated);
      return true;
    }
  };

  loadTrip();
});
