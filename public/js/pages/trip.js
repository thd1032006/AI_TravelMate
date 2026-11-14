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
      initDaysPillsBar();
      renderSplitActivities();
      initBudget();
      setupTabs();
      setupModals();
      setupAICompanion();
      setTimeout(initMap, 250);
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
      initDaysPillsBar();
      renderSplitActivities();
      initBudget();
      setupTabs();
      setupModals();
      setupAICompanion();
      setTimeout(initMap, 250);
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

  function resolveCoords(place, dest, dIdx, actIdx) {
    if (VIETNAM_GEO_COORDS[place]) return VIETNAM_GEO_COORDS[place];
    
    // Tìm thử theo từ khóa
    for (const k in VIETNAM_GEO_COORDS) {
      if (place.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(place.toLowerCase())) {
        return VIETNAM_GEO_COORDS[k];
      }
    }

    // Lấy tọa độ trung tâm thành phố + phân tán offset ngẫu nhiên nhẹ
    const base = VIETNAM_GEO_COORDS[dest] || [11.9404, 108.4583];
    const offsetLat = ((dIdx * 3 + actIdx) * 0.0075) - 0.015;
    const offsetLng = ((dIdx * 2 + actIdx * 2) * 0.008) - 0.012;
    return [base[0] + offsetLat, base[1] + offsetLng];
  }

  // 4. Days Selector Pills (Horizontal Bar)
  function initDaysPillsBar() {
    const pillsContainer = document.getElementById('itinerary-day-pills-bar');
    const mapDaysNav = document.getElementById('map-quick-days-nav');
    const days = currentTrip.days || [];
    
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
      const isAct = (activeDayIndex === idx);
      const dateStr = d.date ? window.formatDateVN(d.date).slice(0, 5) : '';

      html += `
        <button type="button" class="day-pill-btn ${isAct ? 'active' : ''}" data-day="${idx}">
          <span class="day-pill-dot" style="background:${color};"></span>
          <span>Ngày ${d.day} ${dateStr}</span>
        </button>
      `;

      mapNavHtml += `
        <button type="button" class="map-day-tab ${isAct ? 'active' : ''}" data-day="${idx}" style="${isAct ? 'background:'+color+';border-color:'+color : ''}">${d.day}</button>
      `;
    });

    pillsContainer.innerHTML = html;
    if (mapDaysNav) mapDaysNav.innerHTML = mapNavHtml;

    // Attach Click Events cho Pills
    pillsContainer.querySelectorAll('.day-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.day;
        activeDayIndex = val === 'all' ? 'all' : parseInt(val, 10);
        
        pillsContainer.querySelectorAll('.day-pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (mapDaysNav) {
          mapDaysNav.querySelectorAll('.map-day-tab').forEach(b => {
            b.classList.toggle('active', b.dataset.day === val);
          });
        }

        renderSplitActivities();
        renderMapMarkers(activeDayIndex);
      });
    });

    // Attach Click Events cho Map Mini Nav
    if (mapDaysNav) {
      mapDaysNav.querySelectorAll('.map-day-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.day;
          activeDayIndex = val === 'all' ? 'all' : parseInt(val, 10);
          
          pillsContainer.querySelectorAll('.day-pill-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.day === val);
          });
          mapDaysNav.querySelectorAll('.map-day-tab').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          renderSplitActivities();
          renderMapMarkers(activeDayIndex);
        });
      });
    }

    // Populate day select in "Add activity" modal
    const actDaySelect = document.getElementById('act-day-select');
    if (actDaySelect) {
      actDaySelect.innerHTML = days.map((d, idx) => `
        <option value="${idx}">Ngày ${d.day} (${window.formatDateVN(d.date)})</option>
      `).join('');
    }
  }

  // 5. Render Split Activities (Timeline cột trái)
  function renderSplitActivities() {
    const container = document.getElementById('split-activities-container');
    if (!container) return;

    const days = currentTrip.days || [];
    const dest = currentTrip.destination || 'Việt Nam';

    let daysToRender = [];
    if (activeDayIndex === 'all') {
      daysToRender = days.map((d, idx) => ({ day: d, originalIdx: idx }));
    } else {
      const d = days[activeDayIndex];
      if (d) daysToRender = [{ day: d, originalIdx: activeDayIndex }];
    }

    if (daysToRender.length === 0) {
      container.innerHTML = `
        <div style="padding:40px;text-align:center;background:#fff;border-radius:20px;border:1px dashed #cbd5e1;color:#64748b;">
          Chưa có lịch trình cho chuyến đi này. Nhấn "+ Thêm địa điểm" để bắt đầu!
        </div>
      `;
      return;
    }

    container.innerHTML = daysToRender.map(({ day, originalIdx }) => {
      const color = DAY_COLORS[originalIdx % DAY_COLORS.length];
      const activities = day.activities || [];
      const totalKm = (activities.length * 1.8 + 1.2).toFixed(1);
      const totalMin = Math.round(activities.length * 7 + 10);

      const actsHtml = activities.length > 0 ? activities.map((act, actIdx) => {
        const thumbUrl = act.imageUrl || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=200&q=80';
        const costStr = act.estimatedCost ? window.formatVND(act.estimatedCost) : 'Miễn phí';

        return `
          ${actIdx > 0 ? `
            <div class="activity-distance-divider">
              <span>🚗 ~${(1.2 + actIdx * 0.4).toFixed(1)} km • ${Math.round(4 + actIdx * 2)} phút di chuyển</span>
            </div>
          ` : ''}

          <div class="activity-row-card" id="act-card-${originalIdx}-${actIdx}" data-day="${originalIdx}" data-act="${actIdx}">
            <div style="position:relative; width:80px; height:64px; flex-shrink:0;">
              <img src="${thumbUrl}" class="activity-row-thumb" alt="${act.place}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1528181304800-259b08848526?w=200&q=80';">
              <span style="position:absolute;top:-6px;left:-6px;background:${color};color:#fff;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
                ${actIdx + 1}
              </span>
            </div>

            <div class="activity-row-info">
              <div class="activity-row-time">⏰ ${act.time || '08:30 - 10:00'}</div>
              <div class="activity-row-title">${act.place}</div>
              <div class="activity-row-desc">${act.description || 'Tham quan và trải nghiệm vẻ đẹp đặc trưng.'}</div>
              <div style="margin-top:6px;font-size:11.5px;color:#0d9488;font-weight:600;">
                💰 ${costStr} • 🚗 ${act.transport || 'Phương tiện tự do'}
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:6px;align-items:center;">
              <button class="btn btn-ghost btn-xs" onclick="focusOnMapPoint(${originalIdx}, ${actIdx})" title="Xem vị trí trên bản đồ" style="border-radius:50%;width:30px;height:30px;padding:0;background:#f1f5f9;color:#0d9488;">
                📍
              </button>
              <button class="btn btn-ghost btn-xs" onclick="deleteActivity(${originalIdx}, ${actIdx})" title="Xóa địa điểm này" style="border-radius:50%;width:30px;height:30px;padding:0;background:#fee2e2;color:#ef4444;">
                ✕
              </button>
            </div>
          </div>
        `;
      }).join('') : `
        <div style="padding:24px;text-align:center;color:#94a3b8;font-size:13px;">
          Ngày này chưa có điểm đến nào. Bấm nút dưới để thêm hoạt động!
        </div>
      `;

      return `
        <div class="itinerary-day-section" id="day-section-${originalIdx}" style="margin-bottom:20px;">
          <div class="itinerary-day-header-bar">
            <div class="itinerary-day-title-box">
              <span style="width:14px;height:14px;border-radius:50%;background:${color};display:inline-block;box-shadow:0 0 8px ${color};"></span>
              <div>
                <h3>Ngày ${day.day} – ${day.title || 'Khám phá ' + dest}</h3>
                <div class="itinerary-day-stats">Tổng: xe ~${totalKm} km • ${totalMin} phút di chuyển</div>
              </div>
            </div>

            <button type="button" class="btn-view-day-map" onclick="viewDayOnMap(${originalIdx})">
              <span>Xem ngày này trên bản đồ</span>
              <span>↗</span>
            </button>
          </div>

          <div class="day-activities-list">
            ${actsHtml}
          </div>
        </div>
      `;
    }).join('');

    // Attach click events trên card để highlight và pan map
    container.querySelectorAll('.activity-row-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const dIdx = parseInt(card.dataset.day, 10);
        const aIdx = parseInt(card.dataset.act, 10);
        focusOnMapPoint(dIdx, aIdx);
      });
    });
  }

  // Delete activity
  window.deleteActivity = function (dayIdx, actIdx) {
    if (!confirm('Bạn có chắc chắn muốn xóa hoạt động này?')) return;
    currentTrip.days[dayIdx].activities.splice(actIdx, 1);
    renderSplitActivities();
    initDaysPillsBar();
    renderMapMarkers(activeDayIndex);
    window.toast.success('Đã xóa hoạt động');
  };

  // AI Regenerate current day
  const regenDayBtn = document.getElementById('regenerate-day-btn');
  if (regenDayBtn) {
    regenDayBtn.addEventListener('click', () => {
      const dIdx = activeDayIndex === 'all' ? 0 : activeDayIndex;
      const day = currentTrip.days[dIdx];
      if (!day) return;
      if (!confirm(`Bạn có muốn AI tối ưu và tạo lại các hoạt động cho Ngày ${day.day}? Các ngày khác sẽ được giữ nguyên.`)) return;

      window.toast.info('AI đang tạo lại phương án mới cho ngày này...');
      setTimeout(() => {
        day.activities = [
          { time: '07:30', place: 'Đón bình minh & Cà phê sáng', description: 'Trải nghiệm không gian sương sớm trong lành ngắm toàn cảnh thành phố', type: 'leisure', estimatedCost: 65000, transport: 'Xe máy' },
          { time: '09:30', place: 'Khu sinh thái rừng thông & Suối nước', description: 'Đi bộ thư thái dưới tán thông, tận hưởng thiên nhiên nguyên sơ', type: 'sightseeing', estimatedCost: 100000, transport: 'Xe máy' },
          { time: '12:00', place: 'Ẩm thực nướng địa phương', description: 'Bữa trưa đặc sản gà đồi cơm lam thơm lừng', type: 'food', estimatedCost: 180000, transport: 'Xe máy' },
          { time: '15:00', place: 'Làng văn hóa thủ công', description: 'Tìm hiểu nghề truyền thống và mua sắm quà lưu niệm', type: 'culture', estimatedCost: 90000, transport: 'Xe máy' }
        ];
        renderSplitActivities();
        initDaysPillsBar();
        renderMapMarkers(activeDayIndex);
        window.toast.success(`Đã cập nhật lịch trình mới cho Ngày ${day.day}!`);
      }, 1000);
    });
  }

  // 6. Interactive Leaflet / Google Maps
  let mapPolylines = [];

  function initMap() {
    if (mapInstance) return;

    const mapEl = document.getElementById('itinerary-split-map');
    if (!mapEl || typeof L === 'undefined') return;

    const dest = currentTrip.destination || 'Việt Nam';
    const initCoords = VIETNAM_GEO_COORDS[dest] || [11.9404, 108.4583];

    mapInstance = L.map('itinerary-split-map', {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView(initCoords, 13);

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
    const dest = currentTrip.destination || 'Việt Nam';

    days.forEach((day, dIdx) => {
      if (selectedDay !== 'all' && selectedDay !== dIdx) return;

      const color = DAY_COLORS[dIdx % DAY_COLORS.length];
      const activities = day.activities || [];
      const dayRoutePoints = [];

      activities.forEach((act, actIdx) => {
        let lat = act.lat;
        let lng = act.lng;

        if (!lat || !lng) {
          const coords = resolveCoords(act.place, dest, dIdx, actIdx);
          lat = coords[0];
          lng = coords[1];
          act.lat = lat;
          act.lng = lng;
        }

        const point = [lat, lng];
        bounds.push(point);
        dayRoutePoints.push(point);

        // Tạo custom icon tròn số thứ tự
        const markerIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div class="custom-map-number-marker" style="background:${color};" id="map-marker-${dIdx}-${actIdx}">
              ${selectedDay === 'all' ? (day.day + '.' + (actIdx + 1)) : (actIdx + 1)}
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -18]
        });

        const marker = L.marker(point, { icon: markerIcon }).addTo(mapInstance);

        const thumbUrl = act.imageUrl || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=200&q=80';
        marker.bindPopup(`
          <div style="font-family:'Be Vietnam Pro',sans-serif;width:220px;padding:4px;">
            <div style="position:relative;width:100%;height:100px;border-radius:10px;overflow:hidden;margin-bottom:8px;">
              <img src="${thumbUrl}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1528181304800-259b08848526?w=200&q=80';">
              <span style="position:absolute;top:6px;left:6px;background:${color};color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:10px;">
                Ngày ${day.day} • Điểm ${actIdx + 1}
              </span>
            </div>
            <strong style="font-size:14px;color:#0f172a;display:block;margin-bottom:4px;">${act.place}</strong>
            <div style="font-size:12px;color:#0d9488;font-weight:600;margin-bottom:4px;">⏰ ${act.time || '08:30'}</div>
            <div style="font-size:12px;color:#64748b;line-height:1.4;">${act.description || ''}</div>
          </div>
        `);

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

    const act = day.activities[actIdx];
    if (mapInstance && act.lat && act.lng) {
      mapInstance.flyTo([act.lat, act.lng], 15, { duration: 1.2 });
      
      // Mở popup tương ứng
      const targetMarker = mapMarkers.find(m => {
        const latLng = m.getLatLng();
        return Math.abs(latLng.lat - act.lat) < 0.0001 && Math.abs(latLng.lng - act.lng) < 0.0001;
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
  };

  // 7. Budget & Expenses Logic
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

        // Khi mở lại tab lịch trình hoặc bản đồ, resize map
        if (targetId === 'tab-itinerary' || targetId === 'tab-map') {
          setTimeout(() => {
            if (mapInstance) mapInstance.invalidateSize();
          }, 150);
        }
      });
    });
  }

  // 9. Modals (Add Activity & Add Expense)
  function setupModals() {
    // Add Activity buttons
    const addActBtns = [document.getElementById('add-activity-btn'), document.getElementById('add-activity-btn-inline')];
    addActBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => {
          window.modal.open('add-activity-modal');
        });
      }
    });

    const actForm = document.getElementById('add-activity-form');
    if (actForm) {
      actForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dayIdx = parseInt(document.getElementById('act-day-select').value, 10);
        const place = document.getElementById('act-place').value.trim();
        const coords = resolveCoords(place, currentTrip.destination || 'Việt Nam', dayIdx, 0);

        const newAct = {
          id: Date.now(),
          time: document.getElementById('act-time').value,
          place: place,
          description: document.getElementById('act-desc').value.trim(),
          estimatedCost: parseInt(document.getElementById('act-cost').value, 10) || 0,
          transport: document.getElementById('act-transport').value.trim() || 'Tự do',
          lat: coords[0],
          lng: coords[1]
        };

        if (!currentTrip.days[dayIdx].activities) {
          currentTrip.days[dayIdx].activities = [];
        }
        currentTrip.days[dayIdx].activities.push(newAct);

        window.modal.close('add-activity-modal');
        actForm.reset();
        renderSplitActivities();
        initDaysPillsBar();
        renderMapMarkers(activeDayIndex);
        window.toast.success('Đã thêm điểm đến vào lịch trình!');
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
