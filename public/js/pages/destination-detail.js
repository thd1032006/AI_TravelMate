/**
 * AI TravelMate - Destination / Province Detail Page Logic
 * Cấu trúc khoa học chuẩn Gody.vn:
 * Dẫn nhập, Địa lý & Địa hình, Bảng thông số, Lịch sử, Văn hóa con người,
 * Khí hậu thời tiết, Ẩm thực nức tiếng kèm mô tả, Lễ hội, Cẩm nang du lịch
 * & Chế độ WYSIWYG Live Admin In-Page Editor trực tiếp
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const destId = urlParams.get('id') || urlParams.get('destId');
  const destNameParam = urlParams.get('name');
  let isEditMode = urlParams.get('edit') === 'true';

  let destination = null;

  try {
    if (destId) {
      const res = await API.request(`/destinations/${destId}`);
      destination = res.data;
    } else {
      const list = await API.destinations.list({view:'names'});
      if (destNameParam) {
        destination = list.find(d => d.name.toLowerCase().includes(destNameParam.toLowerCase()));
      }
      if (!destination) {
        destination = list.find(d => d.name === 'Hà Nội') || list[0];
      }
      if (destination && destination.id) {
        const fullRes = await API.request(`/destinations/${destination.id}`);
        destination = fullRes.data || destination;
      }
    }
  } catch (err) {
    console.error('Error fetching destination detail:', err);
  }

  if (!destination) {
    document.getElementById('province-banner-name').textContent = 'Chưa tìm thấy điểm đến';
    document.querySelectorAll('.province-actions, .province-subbar, .province-sidebar, .province-visitors-badge').forEach(el => el.remove());
    document.getElementById('btn-hero-back').onclick = () => location.assign('/explore.html');
    document.querySelector('.province-content').innerHTML = `
      <div style="padding:40px;text-align:center;">
        <h3>Không tìm thấy dữ liệu tỉnh thành</h3>
        <a href="/explore.html" class="btn btn-primary" style="margin-top:16px;">Quay lại danh sách</a>
      </div>
    `;
    return;
  }

  document.body.dataset.assistantDestination = destination.name;
  document.body.dataset.assistantDestinationId = destination.id;

  // Check currentUser role strictly from session user
  const currentUser = (window.API?.auth?.getCurrentUser ? window.API.auth.getCurrentUser() : null) ||
                      JSON.parse(localStorage.getItem('travelmate_user') || localStorage.getItem('user') || 'null');
  const isAdmin = Boolean(currentUser && currentUser.role === 'admin');
  const isAdminPortal = Boolean(isAdmin && currentUser.authPortal === 'admin');
  isEditMode = isAdmin && isEditMode;

  // Parse structured sections
  let sections = destination.sections;
  if (typeof sections === 'string') {
    try { sections = JSON.parse(sections); } catch { sections = null; }
  }
  if (!sections) {
    sections = {
      lead: destination.overview || destination.description || '',
      geography: {},
      facts: {
        population: destination.population || 'Đang cập nhật',
        area: destination.area || 'Đang cập nhật',
        terrain: 'Đa dạng',
        elevation: 'Thay đổi theo khu vực',
        licensePlate: destination.license_plate || destination.licensePlate || 'Đang cập nhật',
        phoneCode: destination.phone_code || destination.phoneCode || 'Đang cập nhật',
        postalCode: destination.postal_code || destination.postalCode || 'Đang cập nhật'
      },
      history: '',
      culture: '',
      weather: '',
      cuisine: (Array.isArray(destination.cuisine) ? destination.cuisine : []).map(c => typeof c === 'object' ? c : { name: c, desc: '' }),
      festivals: [],
      travelTips: destination.travel_tips || destination.travelTips || 'Nên chuẩn bị trang phục phù hợp với thời tiết.'
    };
  }

  // Local state arrays
  let currentAttractions = Array.isArray(destination.attractions)
    ? [...destination.attractions]
    : (typeof destination.attractions === 'string' ? JSON.parse(destination.attractions || '[]') : []);

  let currentCuisineList = Array.isArray(sections.cuisine)
    ? [...sections.cuisine]
    : [];

  let currentFestivalList = Array.isArray(sections.festivals)
    ? [...sections.festivals]
    : [];

  const VIRTUAL_ARTICLE_AUTHORS = new Set(['ban biên tập du lịch', 'travel blogger', 'travel editor']);
  let currentArticles = (Array.isArray(destination.articles)
    ? [...destination.articles]
    : (typeof destination.articles === 'string' ? JSON.parse(destination.articles || '[]') : []))
    .filter(art => {
      if (!art) return false;
      if (art.user_id != null) return true;
      const authorNorm = String(art.author || '').trim().toLowerCase();
      return Boolean(authorNorm && !VIRTUAL_ARTICLE_AUTHORS.has(authorNorm));
    });

  const NEUTRAL_IMG_SVG = window.ImageHandler?.PLACEHOLDER_SVG || (
    'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">' +
      '<rect width="640" height="360" fill="#E2E8F0"/>' +
      '<path d="M180 250l85-95 70 72 52-55 93 78H180z" fill="#CBD5E1"/>' +
      '<circle cx="240" cy="122" r="24" fill="#CBD5E1"/>' +
      '<text x="320" y="305" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="16" font-weight="600" fill="#64748B">Chưa có ảnh xác minh</text>' +
      '</svg>'
    )
  );
  function safeVerifiedImg(url) {
    const clean = String(url || '').trim();
    if (!clean || /images\.unsplash\.com/i.test(clean)) return '';
    return clean;
  }
  function normSpotKey(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/['’]/g, '')
      .replace(/\bghenh\b/gi, 'ganh')
      .replace(/\bkhe kem\b/gi, 'kem')
      .replace(/\bdambri\b/gi, 'damb ri')
      .replace(/\bkhleang\b/gi, 'kh leang')
      .replace(/\blang chai co cai beo\b/gi, 'lang chai cai beo')
      .replace(/\bthap cham po sah inu\b/gi, 'thap po sah inu')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }
  function stripSpotPrefix(norm) {
    return norm
      .replace(/^(?:khu du lich sinh thai cong dong|khu du lich sinh thai quoc gia|khu du lich sinh thai|khu du lich quoc gia|khu du lich tam linh sinh thai|khu du lich tam linh|khu du lich bien|khu du lich|du lich|khu di tich lich su quoc gia dac biet|khu di tich quoc gia dac biet|khu di tich lich su van hoa|khu di tich lich su|khu di tich khao co|khu di tich danh thang|khu di tich|di tich quoc gia dac biet|di tich lich su|di tich khao co|di tich|di san van hoa the gioi|quan the di tich va danh thang|quan the di tich|quan the danh thang|quan the|danh thang quoc gia dac biet|danh thang quoc gia|danh thang|khu bao ton thien nhien|khu bao ton|khu du tru sinh quyen the gioi|khu du tru sinh quyen|cong vien dia chat toan cau unesco|vuon quoc gia|khu nghi duong|bai bien|bien|dao|quan dao|vinh|dinh|deo|ho|thac|chua|den|dong|hang|nui|lang nghe truyen thong|lang nghe|lang co|lang|cho noi|cho dem|cho|khu tuong niem|khu luu niem|thanh pho|thi xa|trung tam)\s+/, '')
      .trim() || norm;
  }
  function stripTrailingLoc(norm) {
    return norm
      .replace(/\s+(?:nam dinh|sai gon|thanh pho|tp hcm|ho chi minh|ha noi|da nang|tuyen quang|lang son|binh duong|vung tau|tra vinh|quang ngai|phu quoc|bu dang)$/, '')
      .trim();
  }
  function splitSpotParts(name) {
    const raw = String(name || '');
    const parts = raw
      .split(/\s*[–—]\s*|\s+-\s+|,\s*|\s+và\s+|\s*&\s*|\(|\)/i)
      .map(normSpotKey)
      .filter(p => p.length >= 4);
    return [...new Set([normSpotKey(raw), ...parts])];
  }
  function isCoveredSpot(cp, existingList, usedPlaceIds) {
    const cpId = cp.place_id || cp.placeId;
    if (cpId && usedPlaceIds.has(cpId)) return true;

    const cpNorm = normSpotKey(cp.name);
    const cpCore = stripSpotPrefix(cpNorm);
    const cpBase = stripTrailingLoc(cpNorm);
    const cpDescNorm = normSpotKey(cp.description || cp.desc);
    const cpParts = splitSpotParts(cp.name);

    for (const att of existingList) {
      const attNorm = normSpotKey(att.name);
      const attCore = stripSpotPrefix(attNorm);
      const attDescNorm = normSpotKey(att.desc);
      const attParts = splitSpotParts(att.name);

      if (cpNorm === attNorm) return true;
      if (cpCore.length >= 4 && cpCore === attCore) return true;
      if (cpBase.length >= 8 && (attNorm.includes(cpBase) || attDescNorm.includes(cpBase))) return true;

      for (const ap of attParts) {
        const apCore = stripSpotPrefix(ap);
        if (ap === cpNorm || (cpCore.length >= 4 && apCore === cpCore)) return true;
        if (ap.length >= 7 && (cpNorm.startsWith(ap + ' ') || cpBase.startsWith(ap + ' '))) return true;
        if (cpCore.length >= 6 && apCore.length >= 6 && (apCore.includes(cpCore) || cpCore.includes(apCore))) return true;
      }
      for (const part of cpParts) {
        const partCore = stripSpotPrefix(part);
        if (part.length >= 6 && (attNorm.includes(part) || attDescNorm.includes(part))) return true;
        if (partCore.length >= 6 && (attNorm.includes(partCore) || attCore.includes(partCore) || attDescNorm.includes(partCore))) return true;
      }
      if (cpNorm.length >= 6 && (attNorm.includes(cpNorm) || attDescNorm.includes(cpNorm))) return true;
      if (cpCore.length >= 6 && attDescNorm.includes(cpCore)) return true;
      if (cpNorm.includes('hang dong nui lua') && attNorm.includes('hang dong nui lua')) return true;
      if (cpDescNorm.length >= 40 && attDescNorm.length >= 40 &&
          (attDescNorm.includes(cpDescNorm.slice(0, 60)) || cpDescNorm.includes(attDescNorm.slice(0, 60)))) {
        return true;
      }
    }
    return false;
  }

  // Moderation helpers for user-contributed places (food, accommodation, sightseeing)
  async function approvePlannerPlaceById(placeId, name, onDone) {
    try {
      await API.admin.approvePlannerPlace(placeId);
      window.toast?.success?.(`Đã duyệt địa điểm "${name}".`);
      onDone?.();
    } catch (err) {
      window.appAlert?.(err.message || 'Không thể duyệt địa điểm.', 'error');
    }
  }

  async function deletePlannerPlaceById(placeId, name, onDone) {
    const reason = typeof window.appPrompt === 'function'
      ? await window.appPrompt(
          `Nhập lý do xóa "${name}" (hệ thống sẽ gửi thông báo kèm lý do đến người đã thêm địa điểm):`,
          {
            title: 'Xóa địa điểm chờ phê duyệt',
            placeholder: 'Ví dụ: Địa điểm chưa chính xác hoặc bị trùng lặp...',
            multiline: true,
            required: true,
            confirmText: 'Xác nhận xóa',
            cancelText: 'Hủy'
          }
        )
      : window.prompt(`Nhập lý do xóa "${name}":`)?.trim();
    if (!reason) return;
    try {
      await API.admin.deletePlannerPlace(placeId, reason);
      window.toast?.success?.(`Đã xóa "${name}" và gửi thông báo cho người đóng góp.`);
      onDone?.();
    } catch (err) {
      window.appAlert?.(err.message || 'Không thể xóa địa điểm.', 'error');
    }
  }

  function openPlannerPlaceEditModal(item, { isDining = false, isStay = false, onSaved } = {}) {
    document.getElementById('planner-place-edit-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.id = 'planner-place-edit-backdrop';
    backdrop.className = 'app-dialog-backdrop';
    const selectedTypes = new Set(
      Array.isArray(item.tourismTypes) && item.tourismTypes.length ? item.tourismTypes : ['HER']
    );
    const typeChipsHtml = (!isDining && !isStay) ? `
      <div style="margin-bottom:10px;">
        <div style="font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--color-text-primary);">Loại hình du lịch</div>
        <div id="pp-edit-types" style="display:flex;flex-wrap:wrap;gap:6px;">
          ${CANONICAL_TYPES.map(t => {
            const active = selectedTypes.has(t.code);
            return `<button type="button" data-code="${t.code}" style="font-size:12px;padding:4px 10px;border-radius:999px;cursor:pointer;border:1px solid ${active ? '#0d9488' : 'var(--color-border)'};background:${active ? '#0d9488' : 'var(--color-surface-2)'};color:${active ? '#fff' : 'var(--color-text-secondary)'};">${escapeIntroHtml(t.name)}</button>`;
          }).join('')}
        </div>
      </div>` : '';
    const diningFieldsHtml = isDining ? `
      <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:8px;">Giờ mở cửa
        <input id="pp-edit-hours" type="text" class="app-dialog-input" value="${escapeIntroHtml(item.openingHours || '')}" placeholder="Ví dụ: 07:00 - 22:00">
      </label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <label style="display:block;font-size:12.5px;font-weight:600;">Giá từ (đ)
          <input id="pp-edit-pmin" type="number" min="0" step="1000" class="app-dialog-input" value="${item.priceMinVnd ?? ''}">
        </label>
        <label style="display:block;font-size:12.5px;font-weight:600;">Giá đến (đ)
          <input id="pp-edit-pmax" type="number" min="0" step="1000" class="app-dialog-input" value="${item.priceMaxVnd ?? ''}">
        </label>
      </div>` : '';
    const descFieldHtml = (!isDining && !isStay) ? `
      <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:8px;">Mô tả điểm tham quan
        <textarea id="pp-edit-desc" rows="2" class="app-dialog-input">${escapeIntroHtml(item.description || '')}</textarea>
      </label>` : '';

    backdrop.innerHTML = `
      <div class="app-dialog-card" style="max-width:520px;width:94vw;max-height:90vh;overflow:auto;">
        <div class="app-dialog-header">
          <div class="app-dialog-title-wrap">
            <h3 class="app-dialog-title" style="margin:0;">Chỉnh sửa thông tin địa điểm</h3>
          </div>
          <button type="button" id="pp-edit-close" class="btn btn-ghost btn-sm" aria-label="Đóng">✕</button>
        </div>
        <form id="pp-edit-form" class="app-dialog-body">
          <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:8px;">Tên địa điểm *
            <input id="pp-edit-name" type="text" required maxlength="150" class="app-dialog-input" value="${escapeIntroHtml(item.name || '')}">
          </label>
          <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:8px;">Địa chỉ cụ thể *
            <input id="pp-edit-addr" type="text" required maxlength="300" class="app-dialog-input" value="${escapeIntroHtml(item.address || '')}">
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
            <label style="display:block;font-size:12.5px;font-weight:600;">Vĩ độ (Lat)
              <input id="pp-edit-lat" type="number" step="any" class="app-dialog-input" value="${item.lat ?? ''}">
            </label>
            <label style="display:block;font-size:12.5px;font-weight:600;">Kinh độ (Lng)
              <input id="pp-edit-lng" type="number" step="any" class="app-dialog-input" value="${item.lng ?? ''}">
            </label>
          </div>
          ${typeChipsHtml}
          ${diningFieldsHtml}
          ${descFieldHtml}
          <div style="margin-bottom:8px;">
            <div style="font-size:12.5px;font-weight:600;margin-bottom:4px;">Ảnh địa điểm</div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input id="pp-edit-img" type="text" class="app-dialog-input" style="margin-top:0;flex:1;" value="${escapeIntroHtml(item.imageUrl || '')}" placeholder="/uploads/... hoặc https://...">
              <button type="button" id="pp-edit-pick-img" class="btn btn-secondary btn-sm">Chọn ảnh</button>
            </div>
          </div>
          <div id="pp-edit-err" class="app-dialog-error"></div>
          <div class="app-dialog-footer" style="padding:10px 0 0;">
            <button type="button" id="pp-edit-cancel" class="btn btn-secondary btn-sm" style="border-radius:12px;">Hủy</button>
            <button type="submit" id="pp-edit-submit" class="btn btn-primary btn-sm" style="border-radius:12px;">Lưu chỉnh sửa</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.querySelectorAll('#pp-edit-types button').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.code;
        if (selectedTypes.has(code)) {
          if (selectedTypes.size > 1) selectedTypes.delete(code);
        } else {
          selectedTypes.add(code);
        }
        const active = selectedTypes.has(code);
        btn.style.borderColor = active ? '#0d9488' : 'var(--color-border)';
        btn.style.background = active ? '#0d9488' : 'var(--color-surface-2)';
        btn.style.color = active ? '#fff' : 'var(--color-text-secondary)';
      });
    });

    backdrop.querySelector('#pp-edit-pick-img')?.addEventListener('click', async () => {
      const picked = await pickImageWithLibrary({
        title: `Chọn ảnh cho ${item.name || 'địa điểm'}`,
        currentUrl: document.getElementById('pp-edit-img')?.value || ''
      });
      if (picked) document.getElementById('pp-edit-img').value = picked;
    });

    const close = () => backdrop.remove();
    backdrop.querySelector('#pp-edit-close').addEventListener('click', close);
    backdrop.querySelector('#pp-edit-cancel').addEventListener('click', close);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

    backdrop.querySelector('#pp-edit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('pp-edit-err');
      const submitBtn = document.getElementById('pp-edit-submit');
      errEl.style.display = 'none';
      const payload = {
        name: document.getElementById('pp-edit-name').value.trim(),
        address: document.getElementById('pp-edit-addr').value.trim(),
        imageUrl: document.getElementById('pp-edit-img').value.trim() || null
      };
      const latRaw = document.getElementById('pp-edit-lat').value.trim();
      const lngRaw = document.getElementById('pp-edit-lng').value.trim();
      if (latRaw !== '' || lngRaw !== '') {
        payload.lat = Number(latRaw);
        payload.lng = Number(lngRaw);
      }
      if (isDining) {
        payload.openingHours = document.getElementById('pp-edit-hours').value.trim() || null;
        const pmin = document.getElementById('pp-edit-pmin').value.trim();
        const pmax = document.getElementById('pp-edit-pmax').value.trim();
        payload.priceMinVnd = pmin === '' ? null : Number(pmin);
        payload.priceMaxVnd = pmax === '' ? null : Number(pmax);
      } else if (!isStay) {
        payload.tourismTypes = [...selectedTypes];
        payload.description = document.getElementById('pp-edit-desc').value.trim();
      }
      submitBtn.disabled = true;
      try {
        const res = await API.admin.updatePlannerPlace(item.id, payload);
        close();
        window.toast?.success?.('Đã cập nhật thông tin địa điểm.');
        onSaved?.(res.data);
      } catch (err) {
        errEl.textContent = err.message || 'Không thể lưu chỉnh sửa.';
        errEl.style.display = 'block';
        submitBtn.disabled = false;
      }
    });
  }

  // Merge candidate_places verified images & newly added landmarks into attractions view (without duplicating)
  const candidates = Array.isArray(destination.candidatePlaces) ? destination.candidatePlaces : [];
  const cpList = candidates.filter(p => p.entity_type !== 'accommodation' && (p.moderation_status !== 'pending' || isAdminPortal));
  const publicCpList = cpList.filter(p => p.moderation_status !== 'pending');
  const staysPanelList = isAdminPortal
    ? candidates.filter(p => p.entity_type === 'accommodation' && (p.moderation_status === 'pending' || (urlParams.get('stay') && p.place_id === urlParams.get('stay'))))
    : [];

  let stayPanelHost = null;
  function renderAdminStaysPanel() {
    if (!isAdminPortal) return;
    if (!staysPanelList.length) {
      stayPanelHost?.remove();
      stayPanelHost = null;
      return;
    }
    if (!stayPanelHost) {
      stayPanelHost = document.createElement('section');
      stayPanelHost.id = 'admin-pending-stays-panel';
      stayPanelHost.style.cssText = 'margin:0 0 20px;padding:16px 18px;border:1px solid rgba(245,158,11,0.45);border-radius:16px;background:rgba(245,158,11,0.06);';
      document.getElementById('intro-lead-box')?.before(stayPanelHost);
    }
    stayPanelHost.replaceChildren();
    const heading = document.createElement('h3');
    heading.style.cssText = 'margin:0 0 12px;font-size:15px;font-weight:700;color:#b45309;';
    heading.textContent = 'Địa điểm lưu trú do người dùng đóng góp (Chỉ admin xem · Không hiển thị công khai trên web)';
    stayPanelHost.append(heading);
    const stayParam = urlParams.get('stay');
    for (const [sIdx, stay] of staysPanelList.entries()) {
      const card = document.createElement('div');
      card.className = 'admin-pending-stay-card';
      card.dataset.placeId = stay.place_id;
      card.style.cssText = 'padding:12px 14px;border-radius:12px;background:var(--color-surface,#fff);border:1px solid var(--color-border,#e2e8f0);margin-bottom:10px;';
      const topRow = document.createElement('div');
      topRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;';
      const titleEl = document.createElement('strong');
      titleEl.textContent = stay.name;
      const statusBadge = document.createElement('span');
      const isPending = (stay.moderation_status || 'pending') === 'pending';
      statusBadge.style.cssText = isPending
        ? 'padding:2px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(245,158,11,0.16);color:#b45309;'
        : 'padding:2px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(16,185,129,0.15);color:#047857;';
      statusBadge.textContent = isPending ? 'Chờ phê duyệt' : 'Đã duyệt · Chỉ lưu DB gợi ý';
      topRow.append(titleEl, statusBadge);
      card.append(topRow);
      const addrP = document.createElement('p');
      addrP.style.cssText = 'margin:0 0 4px;font-size:13px;color:var(--color-text-secondary);';
      addrP.textContent = 'Địa chỉ: ' + (stay.address || '');
      card.append(addrP);
      if (stay.lat != null && stay.lng != null) {
        const coordP = document.createElement('p');
        coordP.style.cssText = 'margin:0 0 8px;font-size:12.5px;color:var(--color-text-secondary);';
        coordP.textContent = `Tọa độ: ${Number(stay.lat).toFixed(5)}, ${Number(stay.lng).toFixed(5)}`;
        card.append(coordP);
      }
      if (safeVerifiedImg(stay.image_url)) {
        const img = document.createElement('img');
        img.src = safeVerifiedImg(stay.image_url);
        img.alt = stay.name;
        img.style.cssText = 'width:100%;max-width:260px;max-height:150px;object-fit:cover;border-radius:10px;display:block;margin:6px 0 10px;';
        card.append(img);
      }
      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'Chỉnh sửa';
      editBtn.onclick = () => openPlannerPlaceEditModal(
        { id: stay.place_id, name: stay.name, address: stay.address, lat: stay.lat, lng: stay.lng, imageUrl: stay.image_url },
        {
          isStay: true,
          onSaved: (updated) => {
            stay.name = updated.name;
            stay.address = updated.address;
            stay.lat = updated.lat;
            stay.lng = updated.lng;
            stay.image_url = updated.imageUrl;
            renderAdminStaysPanel();
          }
        }
      );
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm';
      delBtn.style.cssText = 'background:#fee2e2;color:#b91c1c;border:none;border-radius:10px;padding:6px 12px;font-weight:600;cursor:pointer;';
      delBtn.textContent = 'Xóa';
      delBtn.onclick = () => deletePlannerPlaceById(stay.place_id, stay.name, () => {
        staysPanelList.splice(sIdx, 1);
        renderAdminStaysPanel();
      });
      actions.append(editBtn, delBtn);
      if (isPending) {
        const appBtn = document.createElement('button');
        appBtn.type = 'button';
        appBtn.className = 'btn btn-primary btn-sm';
        appBtn.textContent = 'Duyệt địa điểm';
        appBtn.onclick = () => approvePlannerPlaceById(stay.place_id, stay.name, () => {
          stay.moderation_status = 'approved';
          renderAdminStaysPanel();
        });
        actions.append(appBtn);
      }
      card.append(actions);
      stayPanelHost.append(card);
      if (stayParam && stay.place_id === stayParam) {
        requestAnimationFrame(() => card.scrollIntoView({ block: 'center', behavior: 'instant' }));
      }
    }
  }
  renderAdminStaysPanel();

  currentAttractions = currentAttractions.map(att => {
    const obj = typeof att === 'string' ? { name: att } : { ...att };
    const matchedCp = ReviewMedia.matchAttraction(publicCpList,obj.name,obj.placeId);
    const verifiedCpImg = matchedCp?.image_verified ? safeVerifiedImg(matchedCp.image_url) : '';
    const existingSafeImg = safeVerifiedImg(obj.image);
    return {
      ...obj,
      placeId: matchedCp?.place_id || obj.placeId || null,
      moderationStatus: matchedCp?.moderation_status || obj.moderationStatus || 'approved',
      lat: matchedCp?.lat ?? obj.lat ?? null,
      lng: matchedCp?.lng ?? obj.lng ?? null,
      image: verifiedCpImg || existingSafeImg || '',
      imageAttribution: matchedCp?.image_attribution || obj.imageAttribution || '',
      imageLicense: matchedCp?.image_license || obj.imageLicense || '',
      imageSourceUrl: matchedCp?.image_source_url || obj.imageSourceUrl || '',
      formerProvince: matchedCp?.former_province || obj.formerProvince || ''
    };
  });
  const usedPlaceIds = new Set(currentAttractions.map(a => a.placeId).filter(Boolean));
  const sortedAppendCps = [...cpList].sort((a, b) => String(b.description || '').length - String(a.description || '').length);
  for (const cp of sortedAppendCps) {
    const key = normSpotKey(cp.name);
    if (!key) continue;
    const isPending = cp.moderation_status === 'pending';
    if (isPending && !isAdminPortal) continue;
    const contributed = cp.record_origin==='planner';
    if (!(contributed || isPending || ['added_verified', 'merged_former', 'admin', 'admin_approved_enrichment'].includes(cp.record_origin) || cp.image_verified)) continue;
    if ((contributed || isPending) ? usedPlaceIds.has(cp.place_id) : isCoveredSpot(cp, currentAttractions, usedPlaceIds)) continue;
    if (cp.place_id) usedPlaceIds.add(cp.place_id);
    currentAttractions.push({
      name: cp.name,
      placeId: cp.place_id,
      address: cp.address || `${cp.name}, ${destination.name}`,
      desc: cp.description || '',
      tourismTypes: cp.tourismTypes,
      contributed,
      moderationStatus: cp.moderation_status || 'approved',
      lat: cp.lat ?? null,
      lng: cp.lng ?? null,
      submittedBy: cp.submitted_by ?? null,
      image: cp.image_verified || ((contributed || isPending) && cp.image_url?.startsWith('/uploads/')) ? safeVerifiedImg(cp.image_url) : '',
      imageAttribution: cp.image_attribution || '',
      imageLicense: cp.image_license || '',
      imageSourceUrl: cp.image_source_url || '',
      formerProvince: cp.former_province || ''
    });
  }

  let currentBanner = safeVerifiedImg(destination.banner_url) || safeVerifiedImg(destination.imageUrl) || NEUTRAL_IMG_SVG;
  let currentImage = safeVerifiedImg(destination.image_url) || safeVerifiedImg(destination.imageUrl) || currentBanner;

  // ── 1. RENDER HERO & BREADCRUMBS ───────────────────────────
  const heroEl = document.getElementById('province-hero');
  const bannerName = document.getElementById('province-banner-name');
  const visitorsText = document.getElementById('visitors-text');
  const breadcrumbName = document.getElementById('breadcrumb-current-name');
  const sidebarTitle = document.getElementById('sidebar-province-title');
  const planBtn = document.getElementById('btn-plan-for-province');
  const editToggleBtn = document.getElementById('btn-admin-edit-toggle');

  if (heroEl) heroEl.style.backgroundImage = `url('${currentBanner}')`;
  if (bannerName) bannerName.textContent = destination.name;
  document.title = destination.name + ' · Cẩm nang du lịch | Travel Trip';
  const scene = window.journeyCover(destination.name);
  // Preserve uploaded banners and editor previews. Illustrations are never saved to the catalogue.
  if (!isEditMode && scene && !currentBanner.startsWith('/uploads/')) heroEl.style.backgroundImage = 'url(' + scene + ')';
  const highlights = Array.isArray(destination.highlights) ? destination.highlights : [];
  document.getElementById('province-line').textContent =
    highlights.find(h => typeof h === 'string' && h.length < 55) || destination.official_name || '';
  document.getElementById('btn-share-destination').addEventListener('click', async () => {
    const url = location.origin + '/destination-detail.html?id=' + encodeURIComponent(destination.id);
    try {
      if (navigator.share) await navigator.share({ title: document.title, url });
      else {
        await navigator.clipboard.writeText(url);
        window.toast?.success?.('Đã sao chép liên kết điểm đến');
      }
    } catch (error) {
      if (error.name !== 'AbortError') window.prompt('Sao chép liên kết điểm đến', url);
    }
  });
  window.setupNearby(destination);
  if (sidebarTitle) sidebarTitle.textContent = destination.name;
  if (breadcrumbName) breadcrumbName.textContent = destination.name;
  document.getElementById('btn-hero-back')?.addEventListener('click', () => {
    try {
      if (document.referrer && new URL(document.referrer).origin === window.location.origin && window.history.length > 1) {
        window.history.back();
        return;
      }
    } catch {}
    window.location.assign('/explore.html');
  });
  if (planBtn) {
    const planTarget = `/planner.html?destination=${encodeURIComponent(destination.name)}`;
    planBtn.href = currentUser ? planTarget : `/login.html?redirect=${encodeURIComponent(planTarget)}`;
  }

  if (visitorsText) {
    const regionStr = destination.region ? (destination.region.startsWith('Miền') ? destination.region : `Miền ${destination.region}`) : 'Việt Nam';
    const formerList = Array.isArray(destination.former_provinces) ? destination.former_provinces : [];
    const formerStr = formerList.length > 1 ? `Hợp nhất từ: ${formerList.join(', ')}` : '';
    visitorsText.textContent = [regionStr, formerStr].filter(Boolean).join(' • ');
  }

  // Show Admin Edit button in subbar if user is admin or already in edit mode
  if (editToggleBtn) {
    if (isAdmin || isEditMode) {
      editToggleBtn.style.display = 'inline-flex';
      editToggleBtn.addEventListener('click', () => {
        isEditMode = !isEditMode;
        if (isEditMode) enterEditMode();
        else exitEditMode();
      });
    }
  }

  // ── 2. TAB 1: RENDER DETAILED GODY.VN SECTIONS ──────────────
  const introName = document.getElementById('intro-province-name');
  const introOverview = document.getElementById('intro-overview-text');
  const infoHeading = document.getElementById('info-province-heading');
  const factPop = document.getElementById('fact-pop');
  const factArea = document.getElementById('fact-area');
  const factPlate = document.getElementById('fact-plate');
  const factPhone = document.getElementById('fact-phone');
  const factZip = document.getElementById('fact-zip');
  const factTerrain = document.getElementById('fact-terrain');

  function escapeIntroHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderIntroOverview() {
    if (!introOverview) return;
    const rawLead = sections.lead || destination.overview || destination.description || '';
    if (isEditMode || !currentAttractions.length) {
      introOverview.textContent = rawLead;
      return;
    }
    // Link attraction names present in the intro text directly to their card in tab-attractions
    const candidates = currentAttractions
      .map((att, idx) => ({ name: (typeof att === 'string' ? att : att?.name || '').trim(), idx }))
      .filter(a => a.name.length >= 4)
      .sort((a, b) => b.name.length - a.name.length);

    let html = escapeIntroHtml(rawLead);
    const placeholders = [];
    for (const item of candidates) {
      const escaped = escapeIntroHtml(item.name);
      const pattern = new RegExp(escaped.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (pattern.test(html)) {
        const token = `__SPOT_LINK_${placeholders.length}__`;
        html = html.replace(pattern, (matched) => {
          placeholders.push(
            `<a href="#att-name-${item.idx}" class="intro-spot-link" data-spot-idx="${item.idx}" style="color:var(--color-primary);font-weight:600;text-decoration:underline;text-underline-offset:3px;">${matched}</a>`
          );
          return token;
        });
      }
    }
    placeholders.forEach((markup, i) => {
      html = html.replace(`__SPOT_LINK_${i}__`, markup);
    });
    introOverview.innerHTML = html;
    introOverview.querySelectorAll('.intro-spot-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const idx = link.getAttribute('data-spot-idx');
        window.switchTab('tab-attractions');
        const heading = document.getElementById(`att-name-${idx}`);
        if (heading) {
          heading.tabIndex = -1;
          heading.style.scrollMarginTop = '96px';
          heading.focus({ preventScroll: true });
          requestAnimationFrame(() => heading.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }
      });
    });
  }

  if (introName) introName.textContent = destination.official_name || destination.name;
  renderIntroOverview();
  if (infoHeading) infoHeading.textContent = `Thông tin cần biết về ${destination.name}`;

  // Facts
  const facts = sections.facts || {};
  if (factPop) factPop.textContent = facts.population || destination.population || 'Đang cập nhật';
  if (factArea) factArea.textContent = facts.area || destination.area || 'Đang cập nhật';
  if (factPlate) factPlate.textContent = facts.licensePlate || destination.license_plate || destination.licensePlate || 'Đang cập nhật';
  if (factPhone) factPhone.textContent = facts.phoneCode || destination.phone_code || destination.phoneCode || 'Đang cập nhật';
  if (factZip) factZip.textContent = facts.postalCode || destination.postal_code || destination.postalCode || 'Đang cập nhật';
  if (factTerrain) factTerrain.textContent = facts.terrain || 'Đồng bằng & đồi núi';

  const extraFactPairs = [
    ['fact-admin-type', facts.adminType || ''],
    ['fact-center', facts.center || ''],
    ['fact-region-pos', facts.position || ''],
    ['fact-merger', facts.merger || (Array.isArray(destination.former_provinces) && destination.former_provinces.length > 1 ? destination.former_provinces.map(p => `${p} cũ`).join(' + ') : '')],
    ['fact-features', facts.features || ''],
    ['fact-signature-foods', facts.signatureFoods || ''],
  ];
  for (const [id, val] of extraFactPairs) {
    const valEl = document.getElementById(id);
    const rowEl = document.getElementById(`${id}-row`);
    if (valEl && rowEl && val) {
      valEl.textContent = val;
      rowEl.style.display = 'flex';
    }
  }

  // Section 1: Geography
  const secGeoLoc = document.getElementById('sec-geography-loc');
  const secGeoTerrain = document.getElementById('sec-geography-terrain');
  const secGeoRivers = document.getElementById('sec-geography-rivers');
  const secGeoOrigin = document.getElementById('sec-geography-origin');
  const geo = sections.geography || {};

  if (secGeoLoc) secGeoLoc.textContent = geo.location || 'Đang cập nhật vị trí...';
  if (secGeoTerrain) secGeoTerrain.textContent = geo.terrain || 'Đang cập nhật địa hình...';
  if (secGeoRivers) secGeoRivers.textContent = geo.rivers || 'Đang cập nhật sông ngòi...';
  if (secGeoOrigin) secGeoOrigin.textContent = geo.origin || 'Đang cập nhật nguồn gốc tên gọi...';

  // Section 2: History
  const secHistory = document.getElementById('sec-history-desc');
  if (secHistory) secHistory.textContent = sections.history || 'Đang cập nhật lịch sử...';

  // Section 3: Culture
  const secCulture = document.getElementById('sec-culture-desc');
  if (secCulture) secCulture.textContent = sections.culture || 'Đang cập nhật văn hóa & con người...';

  // Section 4: Weather (Keep seasonal climate prose separate from live Open-Meteo card!)
  const secWeather = document.getElementById('sec-weather-desc');
  if (secWeather) secWeather.textContent = sections.weather || 'Đang cập nhật khí hậu & thời tiết...';

  const liveWeatherSlot = document.getElementById('live-weather-widget-slot');
  if (liveWeatherSlot && window.TravelWeatherWidget?.loadAndRenderCompact) {
    const wParams = new URLSearchParams({ placeId: `dest:${destination.id}`, days: '10' });
    window.TravelWeatherWidget.loadAndRenderCompact(liveWeatherSlot, wParams);
  }

  // Section 5: Cuisine
  const cuisineGrid = document.getElementById('cuisine-cards-grid');
  const cuisineTagsBar = document.getElementById('cuisine-tags-bar');
  const cuisineIntroEl = document.getElementById('sec-cuisine-intro');

  if (cuisineIntroEl) {
    if (sections.cuisineIntro && String(sections.cuisineIntro).trim()) {
      cuisineIntroEl.textContent = String(sections.cuisineIntro).trim();
      cuisineIntroEl.style.display = 'block';
    } else {
      cuisineIntroEl.style.display = 'none';
    }
  }

  async function loadDining() {
    const results = document.getElementById('dining-results');
    const area = document.getElementById('dining-area');
    const meal = document.getElementById('dining-slot');
    const veg = document.getElementById('dining-veg');
    function element(parent, tag, text) {
      const el = document.createElement(tag);
      el.textContent = text;
      parent.append(el);
      return el;
    }
    try {
      const { data } = await API.request('/culinary/venues?destinationId=' + destination.id);
      const food = urlParams.get('food');
      if (food?.startsWith('spec:')) {
        const { data: dishes } = await API.request('/culinary/specialties?destinationId=' + destination.id);
        const dish = dishes.find(s => s.specialtyId === food);
        if (dish) {
          const label = document.createElement('p');
          label.textContent = dish.name + ' · ' + (dish.formerProvince || destination.name)
            + (data.some(v => v.specialties.includes(dish.name)) ? '' : ' · Chưa xác minh quán phục vụ món này.');
          results.before(label);
          data.sort((a,b) => Number(b.specialties.includes(dish.name)) - Number(a.specialties.includes(dish.name)));
        }
      }
      const areas = new Set([...(destination.formerProvinces || []), ...data.map(v => v.formerProvince)].filter(Boolean));
      for (const name of areas) area.add(new Option(name, name));
      area.hidden = areas.size < 2;
      function showDining() {
        results.replaceChildren();
        const matches = data.filter(v => (!area.value || v.formerProvince === area.value)
          && (!meal.value || v.mealSlots.includes(meal.value))
          && (!veg.checked || v.dietaryTags.some(tag => /vegetarian|chay/.test(tag))));
        if (!matches.length) results.textContent = 'Chưa có quán đáp ứng lựa chọn này. Bạn có thể tham khảo các món địa phương bên dưới.';
        let targetCard = null;
        for (const v of matches) {
          const isPending = v.moderationStatus === 'pending';
          if (isPending && !isAdminPortal) continue;
          const card = element(results, 'details', '');
          card.dataset.venueId = v.venueId;
          const summary = document.createElement('summary');
          const sumName = document.createElement('span');
          sumName.textContent = v.name;
          summary.append(sumName);
          if (isPending) {
            const badge = document.createElement('span');
            badge.className = 'dining-pending-badge';
            badge.style.cssText = 'margin-left:8px;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(245,158,11,0.16);color:#b45309;';
            badge.textContent = 'Chờ phê duyệt';
            summary.append(badge);
          }
          card.append(summary);
          if (v.venueId === food) {
            card.open = true;
            targetCard = card;
          } else if (isAdminPortal && isPending) {
            card.open = true;
          }
          if (safeVerifiedImg(v.imageUrl)) {
            const img = document.createElement('img');
            img.src = safeVerifiedImg(v.imageUrl);
            img.alt = v.name;
            img.style.cssText = 'width:100%;max-width:320px;max-height:200px;object-fit:cover;border-radius:10px;display:block;margin:8px 0;';
            card.append(img);
          }
          element(card, 'p', v.address);
          if (v.specialties.length) element(card, 'p', 'Món được giới thiệu · ' + v.specialties.join(', '));
          const price = v.pricePerPersonVnd;
          element(card, 'p', (v.openingHours ? v.openingHours + (v.hoursVerified ? '' : ' (cần kiểm tra)') : 'Chưa rõ giờ phục vụ')
            + ' · ' + (price ? [price.min,price.max].map(n => n.toLocaleString('vi-VN')).join('–') + ' đ/người (tham khảo)' : 'Chưa có giá'));
          const query = v.lat != null && v.lng != null ? v.lat + ',' + v.lng : v.name + ', ' + v.address;
          const map = element(card, 'a', v.lat == null ? 'Tìm trên bản đồ' : 'Xem bản đồ');
          map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
          if (/^https:\/\//i.test(v.sourceUrl)) element(card, 'a', 'Xem nguồn').href = v.sourceUrl;
          for (const a of card.querySelectorAll('a')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          if (isAdminPortal && (isPending || v.venueId === food)) {
            const actions = document.createElement('div');
            actions.className = 'planner-moderation-actions';
            actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;';
            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'btn btn-secondary btn-sm';
            editBtn.textContent = 'Chỉnh sửa';
            editBtn.onclick = () => openPlannerPlaceEditModal(
              {
                id: v.venueId,
                name: v.name,
                address: v.address,
                lat: v.lat,
                lng: v.lng,
                imageUrl: v.imageUrl,
                openingHours: v.openingHours,
                priceMinVnd: v.pricePerPersonVnd?.min ?? null,
                priceMaxVnd: v.pricePerPersonVnd?.max ?? null
              },
              {
                isDining: true,
                onSaved: (updated) => {
                  v.name = updated.name;
                  v.address = updated.address;
                  v.lat = updated.lat;
                  v.lng = updated.lng;
                  v.imageUrl = updated.imageUrl;
                  v.openingHours = updated.openingHours;
                  if (updated.priceMinVnd != null && updated.priceMaxVnd != null) {
                    v.pricePerPersonVnd = { min: updated.priceMinVnd, max: updated.priceMaxVnd };
                  }
                  showDining();
                }
              }
            );
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn btn-sm';
            delBtn.style.cssText = 'background:#fee2e2;color:#b91c1c;border:none;border-radius:10px;padding:6px 12px;font-weight:600;cursor:pointer;';
            delBtn.textContent = 'Xóa';
            delBtn.onclick = () => deletePlannerPlaceById(v.venueId, v.name, () => {
              const idx = data.indexOf(v);
              if (idx >= 0) data.splice(idx, 1);
              showDining();
            });
            actions.append(editBtn, delBtn);
            if (isPending) {
              const appBtn = document.createElement('button');
              appBtn.type = 'button';
              appBtn.className = 'btn btn-primary btn-sm';
              appBtn.textContent = 'Duyệt địa điểm';
              appBtn.onclick = () => approvePlannerPlaceById(v.venueId, v.name, () => {
                v.moderationStatus = 'approved';
                showDining();
              });
              actions.append(appBtn);
            }
            card.append(actions);
          }
        }
        return targetCard;
      }
      for (const input of [area, meal, veg]) input.addEventListener('change', showDining);
      const focusedFoodCard = showDining();
      if (focusedFoodCard) {
        requestAnimationFrame(() => focusedFoodCard.scrollIntoView({ block: 'center', behavior: 'instant' }));
      } else if (window.location.hash === '#sec-cuisine') {
        requestAnimationFrame(() => document.getElementById('sec-cuisine')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      }
    } catch (error) {
      results.textContent = 'Chưa tải được danh sách quán. Vui lòng thử lại sau.';
      console.warn('Dining list unavailable', error.name);
    }
  }
  loadDining();

  function renderCuisineSection() {
    if (cuisineTagsBar) {
      let tagsHtml = currentCuisineList.map((c, i) => `
        <span class="badge" style="background:var(--color-success-soft);color:var(--color-success);border:1px solid var(--color-primary-light);font-size:12px;padding:3px 9px;border-radius:999px;">
          ${c.name}
        </span>
      `).join('');
      if (isEditMode) {
        tagsHtml += `
          <button type="button" onclick="addNewCuisineItem()" class="btn btn-sm" style="background:#bbf7d0;color:#166534;border:1px dashed #16a34a;border-radius:999px;font-size:11px;font-weight:700;padding:2px 10px;cursor:pointer;">
            + Thêm món
          </button>
        `;
      }
      cuisineTagsBar.innerHTML = tagsHtml;
    }

    if (cuisineGrid) {
      if (currentCuisineList.length > 0) {
        cuisineGrid.innerHTML = currentCuisineList.map((c, idx) => {
          const isGift = String(c.group || '').toLowerCase().includes('quà');
          const groupBadge = c.group
            ? `<span style="font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;${isGift ? 'background:rgba(217,119,6,0.12);color:var(--color-warning);' : 'background:rgba(13,148,136,0.1);color:var(--color-primary);'}">${c.group}</span>`
            : '';
          return `
          <div class="cuisine-item-card gody-subcard" style="background:var(--color-surface-2);border:1px solid var(--color-border);border-radius:14px;padding:16px;position:relative;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <h4 id="cuis-name-${idx}" ${isEditMode ? 'contenteditable="true"' : ''} style="font-size:15px;font-weight:700;color:var(--color-primary);margin:0;display:flex;align-items:center;gap:6px;">
                <i class="${isGift ? 'fa-solid fa-gift' : 'fa-solid fa-utensils'}" aria-hidden="true"></i> ${c.name}
              </h4>
              <div style="display:flex;align-items:center;gap:6px;">
                ${groupBadge}
                ${isEditMode ? `
                  <button type="button" onclick="deleteCuisineItem(${idx})" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:bold;font-size:14px;" aria-label="Xóa món"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
                ` : ''}
              </div>
            </div>
            <p id="cuis-desc-${idx}" ${isEditMode ? 'contenteditable="true"' : ''} style="font-size:13px;line-height:1.65;color:var(--color-text-secondary);margin:0;white-space:pre-line;">
              ${c.desc || 'Hương vị thơm ngon đặc trưng của vùng miền.'}
            </p>
          </div>
        `;
        }).join('');
      } else {
        cuisineGrid.innerHTML = `<p style="font-size:13px;color:var(--color-text-tertiary);">Đang cập nhật danh mục ẩm thực đặc sản.</p>`;
      }
    }
  }
  renderCuisineSection();

  window.deleteCuisineItem = (idx) => {
    currentCuisineList.splice(idx, 1);
    renderCuisineSection();
  };

  window.addNewCuisineItem = async () => {
    const name = await window.appPrompt('Nhập tên món ăn đặc sản mới:', '', { title: 'Thêm món ăn đặc sản', required: true });
    if (!name || !name.trim()) return;
    const desc = await window.appPrompt('Nhập mô tả hương vị / nét đặc sắc:', 'Món ăn đặc sản nức tiếng với nguyên liệu địa phương tươi ngon.', { title: 'Mô tả món ăn', multiline: true });
    currentCuisineList.push({ name: name.trim(), desc: desc ? desc.trim() : '' });
    renderCuisineSection();
  };

  // Section 6: Festivals
  const festivalGrid = document.getElementById('festival-cards-grid');

  function renderFestivalSection() {
    if (!festivalGrid) return;
    let toolbarHtml = '';
    if (isEditMode) {
      toolbarHtml = `
        <div style="grid-column:1/-1;text-align:right;margin-bottom:8px;">
          <button type="button" onclick="addNewFestivalItem()" class="btn btn-sm" style="background:#bae6fd;color:#0369a1;border:1px dashed #0284c7;border-radius:999px;font-size:12px;font-weight:700;padding:4px 12px;cursor:pointer;">
            + Thêm lễ hội mới
          </button>
        </div>
      `;
    }

    if (currentFestivalList.length > 0) {
      festivalGrid.innerHTML = toolbarHtml + currentFestivalList.map((f, idx) => `
        <div class="festival-item-card" style="background:var(--color-surface-2);border:1px solid var(--color-border);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow-sm);transition:transform 0.2s ease;">
          ${f.image ? `
            <div style="height:170px;position:relative;overflow:hidden;">
              <img src="${safeVerifiedImg(f.image) || NEUTRAL_IMG_SVG}" alt="Lễ hội ${escapeIntroHtml(f.name)}" style="width:100%;height:100%;object-fit:cover;" loading="lazy" onerror="this.onerror=null;this.src='${NEUTRAL_IMG_SVG}';">
              <span style="position:absolute;top:10px;left:10px;background:rgba(15,23,42,0.8);color:#38bdf8;backdrop-filter:blur(4px);padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">
                <i class="fa-regular fa-calendar-days" aria-hidden="true"></i> Lễ hội di sản
              </span>
              ${isEditMode ? `
                <button type="button" onclick="changeFestivalImage(${idx})" style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.7);color:#fff;border:none;padding:4px 8px;border-radius:6px;font-size:11px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                  <i class="fa-regular fa-image" aria-hidden="true"></i> Đổi ảnh
                </button>
              ` : ''}
            </div>
          ` : ''}
          <div style="padding:16px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
                <h4 id="fest-name-${idx}" ${isEditMode ? 'contenteditable="true"' : ''} style="font-size:15px;font-weight:700;color:var(--color-text-primary);margin:0;">
                  ${f.name}
                </h4>
                ${isEditMode ? `
                  <button type="button" onclick="deleteFestivalItem(${idx})" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:bold;font-size:14px;" aria-label="Xóa lễ hội"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
                ` : ''}
              </div>
              <p id="fest-desc-${idx}" ${isEditMode ? 'contenteditable="true"' : ''} style="font-size:13px;line-height:1.65;color:var(--color-text-secondary);margin:0;">
                ${f.desc || 'Lễ hội truyền thống đặc sắc thu hút du khách thập phương.'}
              </p>
            </div>
          </div>
        </div>
      `).join('');
    } else {
      festivalGrid.innerHTML = toolbarHtml + `<p style="font-size:13px;color:var(--color-text-tertiary);">Đang cập nhật thông tin lễ hội truyền thống.</p>`;
    }
  }
  renderFestivalSection();

  async function pickImageWithLibrary({ title, currentUrl, defaultUrl }) {
    if (typeof window.openAdminImagePicker === 'function') {
      return await window.openAdminImagePicker({ title, currentUrl, defaultUrl });
    }
    const fallback = await window.appPrompt(`${title}:`, currentUrl || defaultUrl || '', { title: 'Nhập URL ảnh' });
    return fallback && fallback.trim() ? fallback.trim() : null;
  }

  function openAdminAddItemModal({
    title = 'Thêm mục mới',
    nameLabel = 'Tên *',
    namePlaceholder = 'Nhập tên...',
    showAddress = false,
    addressLabel = 'Địa chỉ / Vị trí',
    addressPlaceholder = '',
    descLabel = 'Mô tả',
    descDefault = '',
    showImage = true,
    defaultImage = '',
    saveLabel = 'Lưu',
    onSave = null
  }) {
    if (typeof window.ensureAdminModalStyles === 'function') {
      window.ensureAdminModalStyles();
    }
    const existing = document.getElementById('admin-add-entity-modal');
    if (existing) existing.remove();

    const backdrop = document.createElement('div');
    backdrop.id = 'admin-add-entity-modal';
    backdrop.className = 'aip-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    let currentImg = defaultImage || '';
    const esc = (v) => String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    backdrop.innerHTML = `
      <div class="aip-dialog" style="max-width:560px;">
        <div class="aip-header">
          <h3><i class="fa-solid fa-plus" style="color:var(--color-primary,#14b8a6);" aria-hidden="true"></i> ${esc(title)}</h3>
          <button type="button" class="aip-close" aria-label="Đóng"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <form id="admin-entity-form" class="aip-body">
          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">${esc(nameLabel)}</label>
            <input type="text" id="aem-name" class="aip-url-input" placeholder="${esc(namePlaceholder)}" required />
          </div>
          ${showAddress ? `
          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">${esc(addressLabel)}</label>
            <input type="text" id="aem-address" class="aip-url-input" placeholder="${esc(addressPlaceholder)}" />
          </div>` : ''}
          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">${esc(descLabel)}</label>
            <textarea id="aem-desc" class="aip-url-input" rows="3" style="resize:vertical;">${esc(descDefault)}</textarea>
          </div>
          ${showImage ? `
          <div>
            <label style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Hình ảnh hiển thị</label>
            <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
              <div class="aip-preview-box" style="width:150px;height:96px;flex-shrink:0;">
                <img id="aem-img-preview" src="${esc(currentImg)}" alt="Xem trước" style="${currentImg ? 'display:block;' : 'display:none;'}" />
                <span id="aem-img-empty" style="font-size:11px;color:var(--color-text-secondary,#94a3b8);${currentImg ? 'display:none;' : ''}">Chưa chọn ảnh</span>
              </div>
              <div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px;">
                <button type="button" id="aem-pick-img-btn" class="btn btn-secondary btn-sm" style="border-radius:10px;justify-content:center;">
                  <i class="fa-regular fa-folder-open" aria-hidden="true"></i> Chọn từ máy / Thư viện ảnh
                </button>
                <input type="text" id="aem-img-url" class="aip-url-input" placeholder="https://... hoặc /uploads/..." value="${esc(currentImg)}" />
              </div>
            </div>
          </div>` : ''}
          <div id="aem-error" style="font-size:12.5px;color:#f87171;min-height:16px;"></div>
          <div class="aip-footer" style="padding:12px 0 0;margin-top:4px;">
            <button type="button" id="aem-cancel-btn" class="btn btn-secondary btn-sm" style="border-radius:10px;">Huỷ</button>
            <button type="submit" id="aem-save-btn" class="btn btn-primary btn-sm" style="border-radius:10px;font-weight:700;">
              <i class="fa-regular fa-floppy-disk" aria-hidden="true"></i> ${esc(saveLabel)}
            </button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(backdrop);
    const nameInput = backdrop.querySelector('#aem-name');
    const addrInput = backdrop.querySelector('#aem-address');
    const descInput = backdrop.querySelector('#aem-desc');
    const imgUrlInput = backdrop.querySelector('#aem-img-url');
    const imgPreview = backdrop.querySelector('#aem-img-preview');
    const imgEmpty = backdrop.querySelector('#aem-img-empty');
    const errEl = backdrop.querySelector('#aem-error');
    const saveBtn = backdrop.querySelector('#aem-save-btn');
    const form = backdrop.querySelector('#admin-entity-form');

    function syncPreview(val) {
      currentImg = String(val || '').trim();
      if (imgUrlInput) imgUrlInput.value = currentImg;
      if (!imgPreview || !imgEmpty) return;
      if (currentImg) {
        imgPreview.src = currentImg;
        imgPreview.style.display = 'block';
        imgEmpty.style.display = 'none';
      } else {
        imgPreview.style.display = 'none';
        imgEmpty.style.display = 'inline';
      }
    }

    imgPreview?.addEventListener('error', () => {
      imgPreview.style.display = 'none';
      imgEmpty.style.display = 'inline';
    });
    imgUrlInput?.addEventListener('input', () => syncPreview(imgUrlInput.value));

    backdrop.querySelector('#aem-pick-img-btn')?.addEventListener('click', async () => {
      const picked = await pickImageWithLibrary({
        title: `Chọn ảnh cho ${(nameInput.value || title).trim()}`,
        currentUrl: currentImg,
        defaultUrl: defaultImage
      });
      if (picked) syncPreview(picked);
    });

    function close() {
      document.removeEventListener('keydown', onEsc);
      backdrop.remove();
    }
    function onEsc(e) {
      if (e.key === 'Escape' && !document.querySelector('.aip-backdrop:not(#admin-add-entity-modal)')) {
        close();
      }
    }
    document.addEventListener('keydown', onEsc);
    backdrop.querySelector('.aip-close')?.addEventListener('click', close);
    backdrop.querySelector('#aem-cancel-btn')?.addEventListener('click', close);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameVal = nameInput.value.trim();
      if (!nameVal) {
        errEl.textContent = 'Vui lòng nhập tên trước khi lưu.';
        nameInput.focus();
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = 'Đang lưu...';
      try {
        if (onSave) {
          await onSave({
            name: nameVal,
            address: addrInput ? addrInput.value.trim() : '',
            desc: descInput.value.trim(),
            image: imgUrlInput ? imgUrlInput.value.trim() : ''
          });
        }
        close();
      } catch (err) {
        errEl.textContent = err.message || 'Không thể lưu, vui lòng thử lại.';
        saveBtn.disabled = false;
        saveBtn.innerHTML = `<i class="fa-regular fa-floppy-disk" aria-hidden="true"></i> ${esc(saveLabel)}`;
      }
    });

    nameInput.focus();
  }

  window.changeFestivalImage = async (idx) => {
    const picked = await pickImageWithLibrary({
      title: `Đổi ảnh lễ hội: ${currentFestivalList[idx]?.name || ''}`,
      currentUrl: currentFestivalList[idx]?.image || ''
    });
    if (picked) {
      currentFestivalList[idx].image = picked;
      renderFestivalSection();
      window.toast?.info ? window.toast.info('Đã cập nhật ảnh lễ hội — nhớ bấm "Lưu thay đổi" để lưu vào hệ thống.') : null;
    }
  };

  window.deleteFestivalItem = (idx) => {
    currentFestivalList.splice(idx, 1);
    renderFestivalSection();
  };

  window.addNewFestivalItem = () => {
    const defaultImg = '';
    openAdminAddItemModal({
      title: 'Thêm lễ hội truyền thống mới',
      nameLabel: 'Tên lễ hội *',
      namePlaceholder: 'Ví dụ: Lễ hội Lồng Tồng...',
      descLabel: 'Thời gian & ý nghĩa lễ hội',
      descDefault: 'Diễn ra vào dịp đầu xuân với nhiều nghi thức văn hóa dân gian trang trọng.',
      defaultImage: defaultImg,
      saveLabel: 'Lưu lễ hội',
      onSave: async ({ name, desc, image }) => {
        currentFestivalList.push({ name, desc, image: image || defaultImg });
        renderFestivalSection();
        await saveAllChanges();
      }
    });
  };

  // Section 3b: Craft Villages (Làng nghề thủ công truyền thống)
  const craftGrid = document.getElementById('craft-villages-grid');
  const craftContainer = document.getElementById('craft-villages-container');

  function renderCraftVillagesSection() {
    if (!craftGrid || !craftContainer) return;
    const craftList = Array.isArray(sections.craftVillages) ? sections.craftVillages : [];
    if (craftList.length === 0) {
      craftContainer.style.display = 'none';
      return;
    }
    craftContainer.style.display = 'block';
    craftGrid.innerHTML = craftList.map((cv, idx) => `
      <div class="craft-village-card" style="background:var(--color-surface-2);border:1px solid var(--color-border);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--shadow-sm);transition:transform 0.2s ease;">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-size:17px;background:rgba(217, 119, 6, 0.12);color:var(--color-warning);width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;flex-shrink:0;"><i class="fa-solid fa-award" aria-hidden="true"></i></span>
          <h5 style="font-size:14.5px;font-weight:700;color:var(--color-primary);margin:0;line-height:1.4;">${cv.name}</h5>
        </div>
        <p style="font-size:13px;line-height:1.65;color:var(--color-text-secondary);margin:0;">
          ${cv.desc || 'Làng nghề thủ công truyền thống lâu đời với kỹ nghệ tinh hoa lưu truyền qua nhiều thế hệ.'}
        </p>
      </div>
    `).join('');
  }
  renderCraftVillagesSection();

  // Section 7: Travel Tips (Cẩm nang du lịch khoa học & đẹp mắt)
  const secTipsEl = document.getElementById('sec-tips-desc');

  function renderTravelTipsSection() {
    if (!secTipsEl) return;
    const rawTips = sections.travelTips || destination.travel_tips || '';
    if (!rawTips.trim()) {
      secTipsEl.innerHTML = `<p style="font-size:14px;color:var(--color-text-secondary);margin:0;">Đang cập nhật cẩm nang du lịch thực tế.</p>`;
      return;
    }

    // Split by numbered sections (7.x or 5.x)
    const parts = rawTips.split(/(?=(?:^|\n)(?:7\.\d+|5\.\d+|\d+\.\d+)\.?\s*[^\n]+)/).filter(p => p.trim());

    if (parts.length <= 1 && !rawTips.includes('.')) {
      secTipsEl.innerHTML = `<p style="font-size:14px;line-height:1.7;color:var(--color-text-secondary);margin:0;white-space:pre-line;">${rawTips}</p>`;
      return;
    }

    function getTipIcon(title) {
      const t = title.toLowerCase();
      if (t.includes('thời điểm') || t.includes('mùa') || t.includes('thời tiết')) return '<i class="fa-regular fa-clock" aria-hidden="true"></i>';
      if (t.includes('phương tiện') || t.includes('di chuyển') || t.includes('xe') || t.includes('đến')) return '<i class="fa-solid fa-car" aria-hidden="true"></i>';
      if (t.includes('mạng') || t.includes('internet') || t.includes('sim') || t.includes('viễn thông')) return '<i class="fa-solid fa-wifi" aria-hidden="true"></i>';
      if (t.includes('tiền') || t.includes('chi phí') || t.includes('thẻ') || t.includes('ngân sách')) return '<i class="fa-regular fa-credit-card" aria-hidden="true"></i>';
      if (t.includes('món ăn') || t.includes('đặc sản') || t.includes('ẩm thực') || t.includes('quà')) return '<i class="fa-solid fa-gift" aria-hidden="true"></i>';
      if (t.includes('lễ hội') || t.includes('trải nghiệm') || t.includes('lưu ý') || t.includes('an toàn')) return '<i class="fa-solid fa-shield-halved" aria-hidden="true"></i>';
      return '<i class="fa-regular fa-lightbulb" aria-hidden="true"></i>';
    }

    secTipsEl.innerHTML = `
      <div class="travel-tips-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:16px;">
        ${parts.map((p, idx) => {
          const lines = p.trim().split('\n');
          const title = lines[0].trim().replace(/^5\./, '7.');
          const body = lines.slice(1).join('\n').trim();
          const icon = getTipIcon(title);
          const paragraphs = body.split(/\n+/).map(pr => pr.trim()).filter(Boolean);
          const bodyHtml = paragraphs.map(pr => {
            const colonMatch = pr.match(/^([^:]{3,35}:)(.*)$/s);
            if (colonMatch) {
              return `<p style="margin:0 0 10px;line-height:1.65;"><strong style="color:var(--color-primary);">${colonMatch[1]}</strong>${colonMatch[2]}</p>`;
            }
            return `<p style="margin:0 0 10px;line-height:1.65;">${pr}</p>`;
          }).join('');

          return `
            <div class="travel-tip-card" style="background:var(--color-surface-2);border:1px solid var(--color-border);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px;box-shadow:var(--shadow-sm);">
              <div style="display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--color-border);padding-bottom:10px;">
                <span style="font-size:20px;background:rgba(13, 148, 136, 0.12);width:38px;height:38px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;flex-shrink:0;">${icon}</span>
                <h4 style="font-size:15px;font-weight:700;color:var(--color-text-primary);margin:0;line-height:1.4;">
                  ${title}
                </h4>
              </div>
              <div style="font-size:13.5px;color:var(--color-text-secondary);flex:1;">
                ${bodyHtml || '<p style="margin:0;">Đang cập nhật hướng dẫn chi tiết.</p>'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
  renderTravelTipsSection();

  // ── 3. TAB 2: ĐỊA ĐIỂM DU LỊCH CHI TIẾT & BỘ LỌC LOẠI HÌNH ────────
  const attractionsHeading = document.getElementById('attractions-heading');
  const attractionsBadge = document.getElementById('attractions-count-badge');
  const attractionsContainer = document.getElementById('attractions-list-container');
  const attractionsFilterBar = document.getElementById('attractions-type-filters');

  const CANONICAL_TYPES = window.TOURISM_TYPES_CONFIG?.TYPES || [
    { code: 'SEA', name: 'Biển & Hải đảo', icon: 'fa-solid fa-umbrella-beach' },
    { code: 'MOU', name: 'Núi & Cao nguyên', icon: 'fa-solid fa-mountain-sun' },
    { code: 'ECO', name: 'Khám phá & Sinh thái', icon: 'fa-solid fa-leaf' },
    { code: 'HER', name: 'Di sản & Văn hóa', icon: 'fa-solid fa-landmark' },
    { code: 'RIV', name: 'Sông nước & Miệt vườn', icon: 'fa-solid fa-ferry' },
    { code: 'URB', name: 'Đô thị & Giải trí', icon: 'fa-solid fa-city' },
    { code: 'SPI', name: 'Tâm linh & Tín ngưỡng', icon: 'fa-solid fa-vihara' },
    { code: 'CRA', name: 'Làng nghề & Trải nghiệm', icon: 'fa-solid fa-palette' }
  ];
  const CANONICAL_TYPE_MAP = new Map(CANONICAL_TYPES.map(t => [t.code, t]));

  function getAttractionTypes(att) {
    const raw = Array.isArray(att?.tourismTypes) ? att.tourismTypes : (Array.isArray(att?.tourism_types) ? att.tourism_types : []);
    const out = [];
    const seen = new Set();
    for (const item of raw) {
      const code = window.TOURISM_TYPES_CONFIG?.normalizeCode
        ? window.TOURISM_TYPES_CONFIG.normalizeCode(item)
        : String(item || '').trim().toUpperCase();
      if (code && CANONICAL_TYPE_MAP.has(code) && !seen.has(code)) {
        seen.add(code);
        out.push(code);
      }
    }
    return out;
  }

  const initialTypeParam = urlParams.get('type') || urlParams.get('category');
  let selectedAttrTypeFilter = (() => {
    if (!initialTypeParam) return 'all';
    const norm = window.TOURISM_TYPES_CONFIG?.normalizeCode
      ? window.TOURISM_TYPES_CONFIG.normalizeCode(initialTypeParam)
      : String(initialTypeParam).trim().toUpperCase();
    return (norm && CANONICAL_TYPE_MAP.has(norm)) ? norm : 'all';
  })();

  window.setAttrTypeFilter = (code) => {
    selectedAttrTypeFilter = code || 'all';
    renderAttractionTypeFilters();
    renderAttractions();
  };

  window.toggleAttractionType = (idx, code) => {
    const att = currentAttractions[idx];
    if (!att) return;
    const types = new Set(getAttractionTypes(att));
    if (types.has(code)) {
      if (types.size > 1) types.delete(code);
    } else {
      types.add(code);
    }
    att.tourismTypes = [...types];
    renderAttractionTypeFilters();
    renderAttractions();
  };

  function renderAttractionTypeFilters() {
    if (!attractionsFilterBar) return;
    const counts = new Map();
    for (const att of currentAttractions) {
      for (const code of getAttractionTypes(att)) {
        counts.set(code, (counts.get(code) || 0) + 1);
      }
    }
    const availableTypes = CANONICAL_TYPES.filter(t => (counts.get(t.code) || 0) > 0);
    if (!availableTypes.length) {
      attractionsFilterBar.innerHTML = '';
      return;
    }
    if (selectedAttrTypeFilter !== 'all' && !counts.has(selectedAttrTypeFilter)) {
      selectedAttrTypeFilter = 'all';
    }

    const chipStyle = (active) => active
      ? 'display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;border:1.5px solid var(--color-primary);background:var(--color-primary);color:#fff;font-size:13px;font-weight:700;cursor:pointer;transition:all 0.2s ease;'
      : 'display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;border:1.5px solid var(--color-border);background:var(--color-surface);color:var(--color-text-secondary);font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s ease;';

    attractionsFilterBar.innerHTML = `
      <div style="background:var(--color-surface);border:1px solid var(--color-border);border-radius:18px;padding:14px 18px;box-shadow:var(--shadow-sm);">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:13px;font-weight:700;color:var(--color-text-primary);display:inline-flex;align-items:center;gap:6px;margin-right:4px;">
            <i class="fa-solid fa-tags" style="color:var(--color-primary);" aria-hidden="true"></i> Loại hình:
          </span>
          <button type="button" class="attr-type-chip ${selectedAttrTypeFilter === 'all' ? 'active' : ''}" data-attr-type="all" aria-pressed="${selectedAttrTypeFilter === 'all'}" onclick="setAttrTypeFilter('all')" style="${chipStyle(selectedAttrTypeFilter === 'all')}">
            <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Tất cả loại hình (${currentAttractions.length})
          </button>
          ${availableTypes.map(t => {
            const active = selectedAttrTypeFilter === t.code;
            const cnt = counts.get(t.code) || 0;
            return `
              <button type="button" class="attr-type-chip ${active ? 'active' : ''}" data-attr-type="${t.code}" aria-pressed="${active}" onclick="setAttrTypeFilter('${t.code}')" style="${chipStyle(active)}">
                <i class="${t.icon}" aria-hidden="true"></i> ${t.name} <span style="opacity:0.8;font-size:11.5px;">(${cnt})</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderAttractions() {
    if (attractionsHeading) attractionsHeading.textContent = `Địa điểm du lịch tại ${destination.name}`;
    if (!attractionsContainer) return;

    const indexed = currentAttractions
      .map((att, idx) => ({ att, idx, types: getAttractionTypes(att) }))
      .filter(({ att }) => att?.moderationStatus !== 'pending' || isAdminPortal);
    const visible = selectedAttrTypeFilter === 'all'
      ? indexed
      : indexed.filter(item => item.types.includes(selectedAttrTypeFilter));

    if (attractionsBadge) {
      attractionsBadge.textContent = selectedAttrTypeFilter === 'all'
        ? `${indexed.length} địa điểm`
        : `${visible.length} / ${indexed.length} địa điểm`;
    }

    let toolbarHtml = '';
    if (isEditMode) {
      toolbarHtml = `
        <div style="margin-bottom:16px;text-align:right;">
          <button type="button" onclick="addNewAttraction()" class="btn btn-primary btn-sm" style="background:#0284c7;border-color:#0284c7;border-radius:12px;font-weight:700;box-shadow:0 2px 8px rgba(2,132,199,0.3);">
            <i class="fa-solid fa-plus" aria-hidden="true"></i> Thêm địa điểm du lịch mới
          </button>
        </div>
      `;
    }

    if (visible.length > 0) {
      attractionsContainer.innerHTML = toolbarHtml + visible.map(({ att, idx, types }) => {
        const typeBadgesHtml = types.length > 0
          ? types.map(code => {
              const meta = CANONICAL_TYPE_MAP.get(code);
              if (!meta) return '';
              return `<span class="att-type-badge" data-type-code="${meta.code}" style="background:rgba(13,148,136,0.12);color:var(--color-primary);border:1px solid rgba(13,148,136,0.28);padding:3px 10px;border-radius:999px;font-weight:600;font-size:11.5px;display:inline-flex;align-items:center;gap:5px;"><i class="${meta.icon}" aria-hidden="true"></i> ${meta.name}</span>`;
            }).join('')
          : `<span style="background:rgba(2,132,199,0.12);color:#0284c7;padding:3px 9px;border-radius:6px;font-weight:600;font-size:11px;display:inline-flex;align-items:center;gap:4px;"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Điểm tham quan đặc trưng</span>`;

        const adminTypeEditorHtml = isEditMode ? `
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            ${CANONICAL_TYPES.map(t => {
              const checked = types.includes(t.code);
              return `<button type="button" onclick="toggleAttractionType(${idx}, '${t.code}')" style="font-size:11px;padding:2px 8px;border-radius:999px;cursor:pointer;border:1px solid ${checked ? '#0284c7' : 'var(--color-border)'};background:${checked ? '#0284c7' : 'var(--color-surface-2)'};color:${checked ? '#fff' : 'var(--color-text-secondary)'};display:inline-flex;align-items:center;gap:4px;"><i class="${t.icon}" aria-hidden="true"></i> ${t.name}</button>`;
            }).join('')}
          </div>
        ` : '';

        const isPendingAttr = att.moderationStatus === 'pending';
        const showImgBox = isPendingAttr ? Boolean(safeVerifiedImg(att.image) || isAdminPortal) : !(att.contributed && !att.image && !isEditMode);
        const pendingBadgeHtml = isPendingAttr
          ? `<span class="att-pending-badge" style="background:rgba(245,158,11,0.16);color:#b45309;border:1px solid rgba(245,158,11,0.38);padding:3px 10px;border-radius:999px;font-weight:700;font-size:11.5px;display:inline-flex;align-items:center;gap:4px;">Chờ phê duyệt</span>`
          : '';
        const pendingModBtnsHtml = (isAdminPortal && isPendingAttr && att.placeId) ? `
          <div class="planner-moderation-actions" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;">
            <button type="button" onclick="editPendingAttraction(${idx})" class="btn btn-secondary btn-sm" style="border-radius:10px;font-size:12px;">Chỉnh sửa</button>
            <button type="button" onclick="deletePendingAttraction(${idx})" class="btn btn-sm" style="background:#fee2e2;color:#b91c1c;border:none;border-radius:10px;font-size:12px;padding:6px 12px;font-weight:600;cursor:pointer;">Xóa</button>
            <button type="button" onclick="approvePendingAttraction(${idx})" class="btn btn-primary btn-sm" style="border-radius:10px;font-size:12px;">Duyệt địa điểm</button>
          </div>
        ` : `
          <div style="display:flex;justify-content:flex-end;">
            <a href="/review.html?destinationId=${destination.id}&destinationName=${encodeURIComponent(destination.name)}&placeName=${encodeURIComponent(att.name)}&placeId=${encodeURIComponent(att.placeId || `spot:${destination.id}:${ReviewMedia.spotKey(att.name)}`)}" class="btn btn-secondary btn-sm" style="border-radius:12px;font-size:12px;display:flex;align-items:center;gap:6px;">
              <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Viết review
            </a>
          </div>
        `;

        return `
        <div class="attraction-card" data-idx="${idx}" data-place-id="${escapeIntroHtml(att.placeId || '')}" data-types="${types.join(',')}" style="position:relative;${!showImgBox ? 'display:block;' : ''}">
          ${!showImgBox ? '' : `
          <div style="position:relative;overflow:hidden;">
            <img class="attraction-img" ${att.image?.startsWith('/images/travel-20261223/') ? 'style="object-fit:contain;background:#eef3f0"' : ''} id="att-img-${idx}" src="${safeVerifiedImg(att.image) || NEUTRAL_IMG_SVG}" alt="${safeVerifiedImg(att.image) ? `Ảnh thực tế ${escapeIntroHtml(att.name)} tại ${escapeIntroHtml(destination.name)}` : `Chưa có ảnh xác minh cho ${escapeIntroHtml(att.name)}`}" onerror="this.onerror=null;this.src='${NEUTRAL_IMG_SVG}';">
            ${att.image?.startsWith('/images/travel-20261223/') && /^https:\/\/commons\.wikimedia\.org\/wiki\//.test(att.imageSourceUrl) ?
              `<span style="position:absolute;top:5px;left:5px;background:#fff;color:#134e4a;padding:3px 6px;font-size:12px"><a href="${escapeIntroHtml(att.imageSourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeIntroHtml(att.imageAttribution?.split(' · ')[0] || 'Nguồn ảnh')}</a> · <a href="https://creativecommons.org/licenses/${att.imageLicense === 'CC BY 3.0' ? 'by' : 'by-sa'}/3.0/" target="_blank" rel="noopener noreferrer">Giấy phép</a></span>` : ''}
            ${safeVerifiedImg(att.image) && att.imageAttribution ? `<span style="position:absolute;bottom:8px;left:8px;padding:2px 8px;border-radius:6px;font-size:10px;background:rgba(15,23,42,0.74);color:#e2e8f0;max-width:calc(100% - 90px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${escapeIntroHtml(att.imageAttribution)}">${att.imageLicense ? `Ảnh: ${escapeIntroHtml(att.imageLicense)}` : 'Ảnh đã xác minh'}</span>` : (!safeVerifiedImg(att.image) ? `<span style="position:absolute;bottom:8px;left:8px;padding:2px 8px;border-radius:6px;font-size:10px;background:rgba(15,23,42,0.68);color:#e2e8f0;">Chưa có ảnh xác minh</span>` : '')}
            ${isEditMode ? `
              <button type="button" class="admin-image-overlay-btn" onclick="changeAttractionImage(${idx})">
                <i class="fa-regular fa-image" aria-hidden="true"></i> Đổi ảnh
              </button>
            ` : ''}
          </div>
          `}
          <div class="attraction-body">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:6px;">
                <h3 class="att-name-text" id="att-name-${idx}" ${isEditMode ? 'contenteditable="true"' : ''} style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0;">
                  ${escapeIntroHtml(att.name)}
                </h3>
                ${isEditMode ? `
                  <button type="button" onclick="deleteAttraction(${idx})" class="btn btn-sm" style="background:#fee2e2;color:#b91c1c;border:none;border-radius:8px;font-size:12px;padding:4px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                    <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa
                  </button>
                ` : ''}
              </div>

              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:12px;margin-bottom:10px;">
                ${typeBadgesHtml}${pendingBadgeHtml}
              </div>
              ${adminTypeEditorHtml}

              <div style="font-size:13px;color:var(--color-text-secondary);margin-bottom:12px;display:flex;align-items:center;gap:6px;">
                <i class="fa-solid fa-location-dot" style="color:var(--color-primary);" aria-hidden="true"></i> <span class="att-addr-text" id="att-addr-${idx}" ${isEditMode ? 'contenteditable="true"' : ''}>${escapeIntroHtml(att.address || `${att.name}, ${destination.location}`)}</span>
              </div>

              <!-- Ghi chú trải nghiệm -->
              <div style="background:var(--color-surface-2);border-left:3px solid var(--color-primary);border-radius:6px;padding:10px 14px;font-size:13px;color:var(--color-text-secondary);margin-bottom:12px;line-height:1.65;">
                <span style="font-weight:700;color:var(--color-primary);">Ghi chú tham quan:</span> 
                <span class="att-desc-text" id="att-desc-${idx}" ${isEditMode ? 'contenteditable="true"' : ''} style="white-space:pre-line;">${escapeIntroHtml(att.desc || (att.contributed ? 'Địa điểm do người dùng đóng góp.' : 'Địa điểm check-in, tìm hiểu văn hóa và thưởng ngoạn cảnh quan đặc sắc.'))}</span>
              </div>
            </div>

            ${pendingModBtnsHtml}
          </div>
        </div>
      `;
      }).join('');
    } else if (currentAttractions.length > 0 && selectedAttrTypeFilter !== 'all') {
      const selMeta = CANONICAL_TYPE_MAP.get(selectedAttrTypeFilter);
      attractionsContainer.innerHTML = toolbarHtml + `
        <div class="empty-state-box" style="text-align:center;padding:36px 20px;">
          <p style="font-size:14px;color:var(--color-text-secondary);margin:0 0 12px;">Chưa có điểm tham quan nào thuộc loại hình “${selMeta?.name || selectedAttrTypeFilter}” tại ${destination.name}.</p>
          <button type="button" class="btn btn-secondary btn-sm" onclick="setAttrTypeFilter('all')">Xem tất cả địa điểm</button>
        </div>
      `;
    } else {
      attractionsContainer.innerHTML = toolbarHtml + `
        <div class="empty-state-box">
          <p style="font-size:14px;color:var(--color-text-secondary);margin:0;">Đang cập nhật các điểm du lịch tại ${destination.name}.</p>
        </div>
      `;
    }
  }
  renderAttractionTypeFilters();
  renderAttractions();

  window.changeAttractionImage = async (idx) => {
    const picked = await pickImageWithLibrary({
      title: `Đổi ảnh địa điểm: ${currentAttractions[idx]?.name || ''}`,
      currentUrl: currentAttractions[idx]?.image || ''
    });
    if (picked) {
      currentAttractions[idx].image = picked;
      const imgEl = document.getElementById(`att-img-${idx}`);
      if (imgEl) imgEl.src = picked;
      if (typeof renderGallery === 'function') renderGallery();
      window.toast?.info ? window.toast.info('Đã cập nhật ảnh địa điểm — nhớ bấm "Lưu thay đổi" để lưu vào hệ thống.') : null;
    }
  };

  window.editPendingAttraction = (idx) => {
    const att = currentAttractions[idx];
    if (!att?.placeId) return;
    openPlannerPlaceEditModal(
      {
        id: att.placeId,
        name: att.name,
        address: att.address,
        lat: att.lat,
        lng: att.lng,
        imageUrl: att.image,
        tourismTypes: getAttractionTypes(att),
        description: att.desc
      },
      {
        onSaved: (updated) => {
          att.name = updated.name;
          att.address = updated.address;
          att.lat = updated.lat;
          att.lng = updated.lng;
          att.image = updated.imageUrl || '';
          att.tourismTypes = updated.tourismTypes || att.tourismTypes;
          att.desc = updated.description || '';
          renderAttractionTypeFilters();
          renderAttractions();
          if (typeof renderGallery === 'function') renderGallery();
        }
      }
    );
  };

  window.approvePendingAttraction = (idx) => {
    const att = currentAttractions[idx];
    if (!att?.placeId) return;
    approvePlannerPlaceById(att.placeId, att.name, () => {
      att.moderationStatus = 'approved';
      renderAttractionTypeFilters();
      renderAttractions();
      if (typeof renderGallery === 'function') renderGallery();
    });
  };

  window.deletePendingAttraction = (idx) => {
    const att = currentAttractions[idx];
    if (!att?.placeId) return;
    deletePlannerPlaceById(att.placeId, att.name, () => {
      currentAttractions.splice(idx, 1);
      renderAttractionTypeFilters();
      renderAttractions();
      if (typeof renderGallery === 'function') renderGallery();
    });
  };

  window.deleteAttraction = async (idx) => {
    if (await window.appConfirm(`Bạn có chắc chắn muốn xóa điểm đến "${currentAttractions[idx].name}"?`, { title: 'Xóa địa điểm', confirmText: 'Xóa', danger: true })) {
      currentAttractions.splice(idx, 1);
      renderAttractionTypeFilters();
      renderAttractions();
      if (typeof renderGallery === 'function') renderGallery();
    }
  };

  window.addNewAttraction = () => {
    const defaultImg = '';
    openAdminAddItemModal({
      title: 'Thêm địa điểm du lịch mới',
      nameLabel: 'Tên địa điểm du lịch *',
      namePlaceholder: `Ví dụ: Thác Bản Giốc, Hồ Thang Hen...`,
      showAddress: true,
      addressLabel: 'Địa chỉ / Khu vực',
      addressPlaceholder: `${destination.location}`,
      descLabel: 'Ghi chú / Mô tả tham quan',
      descDefault: 'Thắng cảnh thiên nhiên và di tích lịch sử ấn tượng.',
      defaultImage: defaultImg,
      saveLabel: 'Lưu địa điểm',
      onSave: async ({ name, address, desc, image }) => {
        const defaultTypes = selectedAttrTypeFilter !== 'all' ? [selectedAttrTypeFilter] : ['HER'];
        currentAttractions.unshift({
          name,
          address: address || `${name}, ${destination.location}`,
          price: 'Tham quan tự do',
          image: image || defaultImg,
          desc: desc || 'Thắng cảnh đặc sắc hấp dẫn du khách.',
          tourismTypes: defaultTypes
        });
        renderAttractionTypeFilters();
        renderAttractions();
        if (typeof renderGallery === 'function') renderGallery();
        await saveAllChanges();
      }
    });
  };

  // ── 4. TAB 2B: ĐỊA ĐIỂM NỔI BẬT & TAB 3: KINH NGHIỆM DU KHÁCH ─
  const featuredPlacesHeading = document.getElementById('featured-places-heading');
  const featuredPlacesContainer = document.getElementById('featured-places-list-container');
  const featuredPlacesBadge = document.getElementById('nav-badge-featured-places');
  const articlesHeading = document.getElementById('articles-heading');
  const articlesContainer = document.getElementById('articles-list-container');
  const articlesBadge = document.getElementById('nav-badge-articles');
  const shareProvinceBtn = document.getElementById('btn-share-province-article');
  const refreshFeaturedBtn = document.getElementById('btn-refresh-featured-places');
  const reviewUrlForProvince = `/review.html?destinationId=${destination.id}&destinationName=${encodeURIComponent(destination.name)}`;

  if (shareProvinceBtn) shareProvinceBtn.href = reviewUrlForProvince;
  let provinceExplorePosts = [], featuredPosts = [];
  let articleTotal = 0, featuredTotal = 0, refreshId = 0;

  function authorAvatar(item, author) {
    const src = item.userAvatar || item.user_avatar || '';
    const image = /^\/api\/auth\/photos\/[a-f0-9-]+\.webp$/i.test(src)
      ? '<img alt="" loading="lazy" width="24" height="24" style="width:100%;height:100%;border-radius:50%" src="' + src + '">'
      : escapeIntroHtml((author[0] || 'U').toUpperCase());
    return Number.isSafeInteger(Number(item.userId)) && Number(item.userId) > 0
      ? '<a href="/traveler.html?id=' + Number(item.userId) + '" style="display:grid;place-items:center;color:inherit;width:100%;height:100%" aria-label="Xem hồ sơ ' + escapeIntroHtml(author) + '">' + image + '</a>'
      : image;
  }

  function authorDisplayName(userId, rawName) {
    if (window.TravelPostReader?.displayAuthorName) {
      return window.TravelPostReader.displayAuthorName(userId, rawName);
    }
    if (currentUser && userId != null && Number(currentUser.id) === Number(userId)) return 'Tôi';
    return rawName || 'Thành viên';
  }

  function renderFeaturedPlaces() {
    if (featuredPlacesHeading) featuredPlacesHeading.textContent = `Địa điểm nổi bật tại ${destination.name}`;
    if (featuredPlacesBadge) featuredPlacesBadge.textContent = String(featuredTotal);
    if (!featuredPlacesContainer) return;

    if (!featuredPosts.length) {
      featuredPlacesContainer.innerHTML = `
        <div class="empty-state-box">
          <div style="font-size:40px;color:var(--color-primary);margin-bottom:12px;"><i class="fa-regular fa-star" aria-hidden="true"></i></div>
          <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;">Chưa có bài viết nào</h3>
          <p style="font-size:14px;color:var(--color-text-secondary);margin:0 0 20px;max-width:480px;margin-left:auto;margin-right:auto;line-height:1.5;">
            Các địa điểm có bài đánh giá từ 4 sao trở lên tại ${escapeIntroHtml(destination.name)} sẽ xuất hiện tại đây sau khi được duyệt.
          </p>
          <a href="${reviewUrlForProvince}" class="btn btn-primary btn-sm" style="border-radius:14px;padding:8px 20px;">
            <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Viết đánh giá ngay
          </a>
        </div>
      `;
      return;
    }

    featuredPlacesContainer.innerHTML = featuredPosts.map(post => {
      const cover = window.TravelPostReader?.safeImgUrl ? window.TravelPostReader.safeImgUrl(post.coverImage) : (post.coverImage || '');
      const author = authorDisplayName(post.userId, post.userName);
      const displayTitle = post.placeName || post.title;
      const imgCount = ReviewMedia.gallery(post).length;
      return `
        <article class="article-card featured-place-article-card" data-post-id="${post.id}" title="Xem bài viết chi tiết" style="cursor:pointer;">
          ${cover ? `
            <div style="position:relative;overflow:hidden;background:var(--color-surface-2);">
              <img ${ReviewMedia.attrs(post)} class="article-img" src="${escapeIntroHtml(cover)}" alt="${escapeIntroHtml(displayTitle)}" loading="lazy" onerror="this.parentElement.style.display='none'">
              <span style="position:absolute;top:10px;left:10px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,118,110,0.9);color:#fff;">${Number(post.rating)} / 5 ★</span>
              ${imgCount > 1 ? `<span style="position:absolute;bottom:8px;right:8px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,23,42,0.8);color:#fff;"><i class="fa-regular fa-images" aria-hidden="true"></i> ${imgCount}</span>` : ''}
            </div>
          ` : ''}
          <div class="article-body" style="${cover ? '' : 'grid-column:1/-1;padding:18px 20px;'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div>
                <h3 class="article-title" style="color:var(--color-text-primary);margin:0 0 4px;">${escapeIntroHtml(displayTitle)}</h3>
                ${post.title && post.title !== displayTitle ? `<div style="font-size:12.5px;font-weight:600;color:var(--color-primary);">${escapeIntroHtml(post.title)}</div>` : ''}
              </div>
              <span class="badge" style="font-size:11px;background:var(--color-primary-soft);color:var(--color-primary);">Đánh giá địa điểm</span>
            </div>
            <p style="font-size:13.5px;color:var(--color-text-secondary);margin:8px 0 12px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">
              ${escapeIntroHtml(post.description || post.content || '')}
            </p>
            <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-secondary);flex-wrap:wrap;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <div style="width:24px;height:24px;border-radius:50%;background:var(--color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">
                  ${authorAvatar(post, author)}
                </div>
                <strong style="color:var(--color-text-primary);">${escapeIntroHtml(author)}</strong>
                <span>· <i class="fa-regular fa-heart" aria-hidden="true"></i> ${post.likes || 0}</span>
                <span>· <i class="fa-regular fa-comment" aria-hidden="true"></i> ${post.commentsCount || 0}</span>
              </div>
              <button type="button" class="btn btn-ghost btn-sm btn-open-province-post" data-post-id="${post.id}" style="color:var(--color-primary);font-size:12px;">Xem bài viết &rsaquo;</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    featuredPlacesContainer.querySelectorAll('.featured-place-article-card').forEach(card => {
      const pid = Number(card.getAttribute('data-post-id'));
      card.addEventListener('click', e => {
        if (e.target.closest('button, a')) return;
        window.TravelPostReader?.open?.(pid, { showRating: true, onUpdated: loadProvinceExplorePosts });
      });
      card.querySelector('.btn-open-province-post')?.addEventListener('click', () => {
        window.TravelPostReader?.open?.(pid, { showRating: true, onUpdated: loadProvinceExplorePosts });
      });
    });
  }

  function renderArticles() {
    if (articlesHeading) articlesHeading.textContent = `Kinh nghiệm du khách · ${destination.name}`;
    const legacyReal = currentArticles.filter(a => a && !a.community_post_id && !a.communityPostId && !a.review_id && !a.reviewId);
    const combined = [
      ...provinceExplorePosts,
      ...legacyReal.map(a => ({
        id: null,
        userId: a.user_id,
        userName: a.author,
        title: a.title,
        description: a.summary,
        content: a.summary,
        coverImage: a.image,
        likes: a.likes || 0,
        commentsCount: 0,
        images: a.image ? [a.image] : []
      }))
    ];
    if (articlesBadge) articlesBadge.textContent = String(articleTotal + legacyReal.length);
    if (!articlesContainer) return;

    let toolbarHtml = '';
    if (isEditMode) {
      toolbarHtml = `
        <div style="margin-bottom:16px;text-align:right;">
          <button type="button" onclick="addNewArticle()" class="btn btn-primary btn-sm" style="background:#0284c7;border-color:#0284c7;border-radius:12px;font-weight:700;box-shadow:0 2px 8px rgba(2,132,199,0.3);">
            <i class="fa-solid fa-plus" aria-hidden="true"></i> Thêm bài viết cẩm nang mới
          </button>
        </div>
      `;
    }

    if (combined.length > 0) {
      articlesContainer.innerHTML = toolbarHtml + combined.map((art, idx) => {
        const rawCover = window.TravelPostReader?.safeImgUrl ? window.TravelPostReader.safeImgUrl(art.coverImage) : (art.coverImage || '');
        const cover = rawCover && !/images\.unsplash\.com/i.test(rawCover) ? rawCover : '';
        const author = authorDisplayName(art.userId, art.userName);
        const imgCount = ReviewMedia.gallery(art).length;
        const ratingBadge = art.rating
          ? `<span class="tt-rating-pill" style="font-size:11px;padding:2px 8px;"><i class="fa-solid fa-star" aria-hidden="true"></i> ${Number(art.rating)}</span>`
          : '';
        const articleKindLabel = art.postType === 'trip'
          ? (art.rating ? 'Đánh giá chuyến đi' : 'Chia sẻ hành trình')
          : (art.rating ? (art.placeName ? 'Đánh giá địa điểm' : 'Đánh giá') : (art.postType === 'qa' ? 'Hỏi đáp' : 'Cẩm nang trải nghiệm'));
        return `
        <div class="article-card province-article-card" data-post-id="${art.id || ''}" style="position:relative;cursor:${art.id ? 'pointer' : 'default'};">
          ${cover ? `
            <div style="position:relative;overflow:hidden;background:var(--color-surface-2);">
              <img ${ReviewMedia.attrs(art)} class="article-img" id="art-img-${idx}" src="${escapeIntroHtml(cover)}" alt="${escapeIntroHtml(art.title)}" loading="lazy" onerror="this.parentElement.style.display='none'">
              ${imgCount > 1 ? `<span style="position:absolute;bottom:8px;right:8px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,23,42,0.8);color:#fff;"><i class="fa-regular fa-images" aria-hidden="true"></i> ${imgCount}</span>` : ''}
            </div>
          ` : ''}
          <div class="article-body" style="${cover ? '' : 'grid-column:1/-1;padding:18px 20px;'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div>
                <h3 class="article-title" id="art-title-${idx}" style="color:var(--color-text-primary);margin:0 0 4px;">${escapeIntroHtml(art.title)}</h3>
                ${art.placeName || art.destinations?.length ? `<div style="font-size:12px;color:var(--color-primary);font-weight:600;margin-bottom:4px;"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeIntroHtml(art.placeName || art.destinations.join(' → '))}</div>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${ratingBadge}
                <span class="badge" style="font-size:11px;background:var(--color-primary-soft);color:var(--color-primary);">${articleKindLabel}</span>
              </div>
            </div>
            <p id="art-summary-${idx}" style="font-size:13.5px;color:var(--color-text-secondary);margin:8px 0 12px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">
              ${escapeIntroHtml(art.description || art.content || '')}
            </p>
            <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-secondary);flex-wrap:wrap;gap:8px;">
              <div style="display:flex;align-items:center;gap:6px;">
                <div style="width:22px;height:22px;border-radius:50%;background:var(--color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">
                  ${authorAvatar(art, author)}
                </div>
                <strong id="art-author-${idx}" style="color:var(--color-text-primary);">${escapeIntroHtml(author)}</strong>
              </div>
              <div style="display:flex;gap:12px;align-items:center;">
                <span><i class="fa-regular fa-heart" aria-hidden="true"></i> ${art.likes || 0}</span>
                <span><i class="fa-regular fa-comment" aria-hidden="true"></i> ${art.commentsCount || 0}</span>
                ${art.id ? `<button type="button" class="btn btn-ghost btn-sm btn-open-exp-post" data-post-id="${art.id}" style="color:var(--color-primary);font-size:12px;padding:2px 8px;">Xem &amp; tương tác &rsaquo;</button>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
      }).join('');

      articlesContainer.querySelectorAll('.province-article-card[data-post-id]').forEach(card => {
        const pid = Number(card.getAttribute('data-post-id'));
        if (!pid) return;
        card.addEventListener('click', e => {
          if (e.target.closest('button, a')) return;
          window.TravelPostReader?.open?.(pid, { showRating: true, onUpdated: loadProvinceExplorePosts });
        });
        card.querySelector('.btn-open-exp-post')?.addEventListener('click', () => {
          window.TravelPostReader?.open?.(pid, { showRating: true, onUpdated: loadProvinceExplorePosts });
        });
      });
    } else {
      articlesContainer.innerHTML = toolbarHtml + `
        <div class="empty-state-box">
          <div style="font-size:40px;color:var(--color-primary);margin-bottom:12px;"><i class="fa-regular fa-file-lines" aria-hidden="true"></i></div>
          <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;">
            Chưa có bài viết nào
          </h3>
          <p style="font-size:14px;color:var(--color-text-secondary);margin:0 0 20px;max-width:480px;margin-left:auto;margin-right:auto;line-height:1.5;">
            Chưa có bài viết chia sẻ kinh nghiệm nào về ${escapeIntroHtml(destination.name)}. Hãy là người đầu tiên chia sẻ trải nghiệm thực tế của bạn!
          </p>
          <a href="${reviewUrlForProvince}" class="btn btn-primary btn-sm" style="border-radius:14px;padding:8px 20px;">
            <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Viết đánh giá ngay
          </a>
        </div>
      `;
    }
  }

  async function loadPage(featured, reset, ticket) {
    const container = featured ? featuredPlacesContainer : articlesContainer;
    const items = featured ? featuredPosts : provinceExplorePosts;
    if (!container) return;
    const button = container.querySelector('[data-more-posts]');
    if (button) button.disabled = true;
    try {
      const result = await API.places.explorePostsPage({
        destinationId: destination.id, minRating: featured ? 4 : null,
        placeOnly: featured,
        offset: reset ? 0 : items.length, limit: 12
      });
      if (ticket !== refreshId) return;
      const loaded = reset ? result.data : [...new Map([...items,...result.data].map(p => [p.id,p])).values()];
      if (featured) {
        featuredPosts = loaded;
        featuredTotal = result.total;
        renderFeaturedPlaces();
      } else {
        provinceExplorePosts = loaded;
        articleTotal = result.total;
        renderArticles();
      }
      if (loaded.length < result.total && result.data.length) {
        const more = document.createElement('button');
        more.type = 'button';
        more.dataset.morePosts = '';
        more.className = 'btn btn-secondary';
        more.textContent = 'Xem thêm (' + (result.total - loaded.length) + ')';
        more.onclick = () => loadPage(featured,false,ticket);
        container.append(more);
      }
    } catch {
      if (button) button.disabled = false;
      window.toast?.error?.('Chưa tải được bài viết của tỉnh. Hãy thử lại.');
    }
  }

  function loadProvinceExplorePosts() {
    const ticket = ++refreshId;
    return Promise.all([loadPage(true,true,ticket),loadPage(false,true,ticket)]);
  }

  refreshFeaturedBtn?.addEventListener('click', () => { void loadProvinceExplorePosts(); });
  renderFeaturedPlaces();
  renderArticles();
  void loadProvinceExplorePosts();

  window.changeArticleImage = async (idx) => {
    const picked = await pickImageWithLibrary({
      title: `Đổi ảnh bài viết: ${currentArticles[idx]?.title || ''}`,
      currentUrl: currentArticles[idx]?.image || ''
    });
    if (picked) {
      currentArticles[idx].image = picked;
      const imgEl = document.getElementById(`art-img-${idx + provinceExplorePosts.length}`);
      if (imgEl) imgEl.src = picked;
      window.toast?.info ? window.toast.info('Đã cập nhật ảnh bài viết — nhớ bấm "Lưu thay đổi" để lưu vào hệ thống.') : null;
    }
  };

  window.deleteArticle = async (idx) => {
    if (await window.appConfirm('Bạn có chắc chắn muốn xóa bài viết này?', { title: 'Xóa bài viết', confirmText: 'Xóa', danger: true })) {
      currentArticles.splice(idx, 1);
      renderArticles();
    }
  };

  window.addNewArticle = () => {
    openAdminAddItemModal({
      title: 'Thêm bài viết cẩm nang mới',
      nameLabel: 'Tiêu đề bài viết *',
      namePlaceholder: 'Ví dụ: Kinh nghiệm du lịch tự túc 3 ngày 2 đêm...',
      descLabel: 'Tóm tắt bài viết',
      descDefault: 'Kinh nghiệm khám phá ẩm thực và check-in các tọa độ đẹp nhất.',
      defaultImage: currentBanner,
      saveLabel: 'Lưu bài viết',
      onSave: async ({ name, desc, image }) => {
        currentArticles.unshift({
          id: Date.now(),
          user_id: currentUser?.id || null,
          title: name,
          author: currentUser?.name || '',
          image: image || currentBanner,
          summary: desc || 'Tổng hợp kinh nghiệm chi tiết.',
          likes: 150,
          shares: 45
        });
        renderArticles();
        await saveAllChanges();
      }
    });
  };

  // ── 5. TAB 4: THƯ VIỆN HÌNH ẢNH ─────────────────────────────
  const galleryContainer = document.getElementById('gallery-container');
  function renderGallery() {
    if (!galleryContainer) return;
    const rawGallery = [
      safeVerifiedImg(currentBanner),
      ...currentAttractions.map(a => safeVerifiedImg(a.image)),
      safeVerifiedImg(currentImage)
    ].filter(Boolean);
    const images = [...new Set(rawGallery)];

    // Add data-lightbox attribute for auto-initialization
    galleryContainer.setAttribute('data-lightbox', 'destination-gallery');

    galleryContainer.innerHTML = images.map((img, idx) => `
      <div class="gallery-item" data-index="${idx}">
        <img 
          src="${img}" 
          data-fullsize="${img}" 
          alt="Ảnh ${destination.name} ${idx + 1}"
          title="${destination.name}"
          data-caption="Hình ảnh du lịch ${destination.name}"
          loading="lazy"
        >
        <div class="gallery-item-overlay">${destination.name}</div>
        <div class="gallery-item-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </div>
      </div>
    `).join('');

    // Initialize lightbox manually for better control
    const lightboxImages = images.map((img, idx) => ({
      url: img,
      thumbnail: img,
      title: `${destination.name}`,
      caption: `Hình ảnh du lịch ${destination.name} (${idx + 1}/${images.length})`,
      alt: `Ảnh ${destination.name} ${idx + 1}`
    }));

    if (window.Lightbox && lightboxImages.length > 0) {
      const lightbox = new window.Lightbox(lightboxImages);

      // Attach click handlers
      galleryContainer.querySelectorAll('.gallery-item').forEach((item, index) => {
        item.addEventListener('click', () => {
          lightbox.open(index);
        });
      });
    }
  }
  renderGallery();

  // ── 6. SIDEBAR NAVIGATION & SCROLLSPY LOGIC ────────────────
  const navItemBtns = document.querySelectorAll('.nav-item-btn, .tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const navBadgeAttractions = document.getElementById('nav-badge-attractions');
  if (navBadgeAttractions) {
    navBadgeAttractions.textContent = currentAttractions.length;
  }

  const provinceSidebarEl = document.getElementById('province-sidebar');
  const mobileSidebarToggle = document.getElementById('mobile-sidebar-toggle');
  const mobileSidebarLabel = document.getElementById('mobile-sidebar-active-label');
  const provinceLayoutEl = document.querySelector('.province-layout');

  function setMobileSidebarOpen(open) {
    if (!provinceSidebarEl) return;
    provinceSidebarEl.classList.toggle('mobile-expanded', Boolean(open));
    if (mobileSidebarToggle) {
      mobileSidebarToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  function updateMobileSidebarLabel(btnEl) {
    if (!mobileSidebarLabel || !btnEl) return;
    const textEl = btnEl.querySelector('.nav-item-text');
    const txt = (textEl ? textEl.textContent : btnEl.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt) mobileSidebarLabel.textContent = txt;
  }

  function ensureSidebarItemVisible(btnEl) {
    if (!provinceSidebarEl || !btnEl || window.innerWidth <= 960) return;
    if (provinceSidebarEl.scrollHeight <= provinceSidebarEl.clientHeight) return;
    const sbRect = provinceSidebarEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    const pad = 16;
    if (btnRect.top < sbRect.top + pad) {
      provinceSidebarEl.scrollTop += btnRect.top - (sbRect.top + pad);
    } else if (btnRect.bottom > sbRect.bottom - pad) {
      provinceSidebarEl.scrollTop += btnRect.bottom - (sbRect.bottom - pad);
    }
  }

  mobileSidebarToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = provinceSidebarEl?.classList.contains('mobile-expanded');
    setMobileSidebarOpen(!isOpen);
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 960 && provinceSidebarEl?.classList.contains('mobile-expanded')) {
      if (!provinceSidebarEl.contains(e.target)) {
        setMobileSidebarOpen(false);
      }
    }
  });

  window.switchTab = (targetTabId) => {
    let activeBtn = null;
    // Update active tab buttons
    navItemBtns.forEach(btn => {
      const btnTab = btn.getAttribute('data-tab');
      const btnTarget = btn.getAttribute('data-target');
      if (btnTab === targetTabId && !btnTarget) {
        btn.classList.add('active');
        activeBtn = btn;
      } else if (!btnTarget || targetTabId !== 'tab-intro') {
        btn.classList.remove('active');
      }
    });

    if (activeBtn) {
      updateMobileSidebarLabel(activeBtn);
      ensureSidebarItemVisible(activeBtn);
    } else if (targetTabId === 'tab-intro') {
      const firstIntroBtn = document.querySelector('.nav-item-btn[data-tab="tab-intro"]');
      if (firstIntroBtn) {
        firstIntroBtn.classList.add('active');
        updateMobileSidebarLabel(firstIntroBtn);
        ensureSidebarItemVisible(firstIntroBtn);
      }
    }

    // Show target tab pane
    tabPanes.forEach(pane => {
      if (pane.id === targetTabId) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // On mobile or small screen, close collapsed TOC and scroll into content view cleanly
    if (window.innerWidth <= 960) {
      setMobileSidebarOpen(false);
      document.querySelector('.province-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Wire up nav clicks (Tabs and Anchor Subsections)
  navItemBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = btn.getAttribute('data-tab') || 'tab-intro';
      const targetSelector = btn.getAttribute('data-target');

      setMobileSidebarOpen(false);
      updateMobileSidebarLabel(btn);

      // Make sure target tab is active
      const currentActivePane = document.querySelector('.tab-pane.active');
      if (!currentActivePane || currentActivePane.id !== targetTab) {
        window.switchTab(targetTab);
      }

      if (targetSelector) {
        const targetEl = document.querySelector(targetSelector);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        navItemBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        ensureSidebarItemVisible(btn);
      } else {
        window.switchTab(targetTab);
        navItemBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        ensureSidebarItemVisible(btn);
        const contentTop = (document.querySelector('.province-content')?.offsetTop || 350) - (window.innerWidth <= 960 ? 132 : 90);
        window.scrollTo({
          top: Math.max(0, contentTop),
          behavior: 'smooth'
        });
      }
    });
  });

  // Desktop sticky sidebar: wheel chaining through lower section down to "Thư viện hình ảnh"
  // and only passing scroll to page/footer once bottom of sidebar is reached
  provinceSidebarEl?.addEventListener('wheel', (e) => {
    if (window.innerWidth <= 960) return;
    const maxScroll = provinceSidebarEl.scrollHeight - provinceSidebarEl.clientHeight;
    if (maxScroll <= 1) return;
    const atTop = provinceSidebarEl.scrollTop <= 0;
    const atBottom = provinceSidebarEl.scrollTop >= maxScroll - 1;
    if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
      e.preventDefault();
      provinceSidebarEl.scrollTop = Math.max(0, Math.min(maxScroll, provinceSidebarEl.scrollTop + e.deltaY));
    }
  }, { passive: false });

  const placeIndex = currentAttractions.findIndex(a=>a.placeId && a.placeId===urlParams.get('placeId'));
  const linkedSpot = placeIndex>=0 ? String(placeIndex) : urlParams.get('spot');
  if (linkedSpot && /^\d+$/.test(linkedSpot)) {
    selectedAttrTypeFilter = 'all';
    renderAttractionTypeFilters();
    renderAttractions();
    const heading = document.getElementById(`att-name-${linkedSpot}`);
    if (heading) {
      window.switchTab('tab-attractions');
      heading.tabIndex = -1;
      heading.style.scrollMarginTop = '96px';
      heading.focus({ preventScroll: true });
      requestAnimationFrame(() => heading.scrollIntoView({ block:'start',behavior:'instant' }));
      document.body.dataset.assistantPlaceId = currentAttractions[linkedSpot]?.placeId || `poi:${destination.id}:${linkedSpot}`;
    }
  } else if (selectedAttrTypeFilter !== 'all' || window.location.hash === '#tab-attractions') {
    window.switchTab('tab-attractions');
  }

  // ScrollSpy: Automatically highlight active section on the locked sidebar
  const trackedSections = [
    { id: '#intro-lead-box', selector: '#intro-lead-box' },
    { id: '#province-facts-section', selector: '#province-facts-section' },
    { id: '#sec-geography', selector: '#sec-geography' },
    { id: '#sec-history', selector: '#sec-history' },
    { id: '#sec-culture', selector: '#sec-culture' },
    { id: '#sec-weather', selector: '#sec-weather' },
    { id: '#sec-cuisine', selector: '#sec-cuisine' },
    { id: '#sec-festivals', selector: '#sec-festivals' },
    { id: '#sec-tips', selector: '#sec-tips' }
  ];

  let scrollSpyTimeout = null;
  window.addEventListener('scroll', () => {
    if (scrollSpyTimeout) return;
    scrollSpyTimeout = setTimeout(() => {
      scrollSpyTimeout = null;
      const introPane = document.getElementById('tab-intro');
      if (!introPane || !introPane.classList.contains('active')) return;

      const scrollPos = window.scrollY + 140;
      let currentActiveId = null;

      for (const sec of trackedSections) {
        const el = document.querySelector(sec.selector);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            currentActiveId = sec.id;
            break;
          }
        }
      }

      if (currentActiveId) {
        let matchedBtn = null;
        navItemBtns.forEach(btn => {
          if (btn.getAttribute('data-target') === currentActiveId) {
            btn.classList.add('active');
            matchedBtn = btn;
          } else if (btn.getAttribute('data-target')) {
            btn.classList.remove('active');
          }
        });
        if (matchedBtn) updateMobileSidebarLabel(matchedBtn);
      }

      // Sync desktop sticky sidebar scroll into lower items once scrolling past Section 7
      if (window.innerWidth > 960 && provinceSidebarEl) {
        const maxSidebarScroll = provinceSidebarEl.scrollHeight - provinceSidebarEl.clientHeight;
        if (maxSidebarScroll > 1) {
          const secTips = document.getElementById('sec-tips');
          if (secTips) {
            const secTipsRect = secTips.getBoundingClientRect();
            const secTipsTop = secTipsRect.top + window.scrollY;
            const secTipsStart = secTipsTop + Math.min(220, secTipsRect.height * 0.25);
            const layoutRect = provinceLayoutEl ? provinceLayoutEl.getBoundingClientRect() : null;
            const layoutBottom = layoutRect
              ? layoutRect.bottom + window.scrollY
              : secTipsTop + secTipsRect.height;
            const syncEndY = Math.max(secTipsStart + 80, layoutBottom - window.innerHeight - 60);
            const syncStartY = Math.max(0, secTipsStart - 160);
            if (window.scrollY <= syncStartY) {
              if (currentActiveId) {
                const activeBtn = document.querySelector(`.nav-item-btn[data-target="${currentActiveId}"]`);
                ensureSidebarItemVisible(activeBtn);
              }
            } else {
              const progress = Math.max(0, Math.min(1, (window.scrollY - syncStartY) / Math.max(80, syncEndY - syncStartY)));
              provinceSidebarEl.scrollTop = Math.round(maxSidebarScroll * progress);
            }
          }
        }
      }
    }, 60);
  }, { passive: true });

  // ── 6.1 FAVORITES & TRAVEL MAP & ADD TO TRIP INTEGRATION ──
  const favBtn = document.getElementById('btn-favorite-dest');
  const favIcon = document.getElementById('fav-icon');
  const favText = document.getElementById('fav-btn-text');
  let isFavoriteState = false;

  function updateFavoriteUI(isFav) {
    isFavoriteState = isFav;
    if (!favBtn) return;
    favBtn.setAttribute('aria-pressed', String(Boolean(isFav)));
    if (isFav) {
      if (favIcon) favIcon.innerHTML = '<i class="fa-solid fa-heart" aria-hidden="true"></i>';
      if (favText) favText.textContent = 'Đã lưu yêu thích';

    } else {
      if (favIcon) favIcon.innerHTML = '<i class="fa-regular fa-heart" aria-hidden="true"></i>';
      if (favText) favText.textContent = 'Lưu yêu thích';

    }
  }

  if (currentUser && destination.id) {
    API.favorites.check(destination.id).then(res => {
      if (res && res.isFavorite) updateFavoriteUI(true);
    }).catch(err => console.debug('Check favorite err:', err));
  }

  if (favBtn) {
    favBtn.addEventListener('click', async () => {
      if (!currentUser) {
        if (window.AuthGuard && typeof window.AuthGuard.showLoginModal === 'function') {
          window.AuthGuard.showLoginModal('Vui lòng đăng nhập để lưu điểm đến vào danh sách yêu thích!');
        } else {
          window.appAlert?.('Vui lòng đăng nhập để lưu địa điểm yêu thích', 'info');
        }
        return;
      }
      try {
        favBtn.disabled = true;
        const res = await API.favorites.toggle(destination.id);


        const newState = res ? (res.favorited ?? res.isFavorite) : !isFavoriteState;
        updateFavoriteUI(newState);
        if (newState) {
          window.appAlert?.(`Đã thêm ${destination.name} vào danh sách yêu thích`, 'success');
        } else {
          window.toast?.info 
            ? window.toast.info(`Đã xóa ${destination.name} khỏi danh sách yêu thích`) 
            : null;
        }
      } catch (err) {
        window.toast?.error ? window.toast.error('Không thể cập nhật danh sách yêu thích') : null;
      } finally { favBtn.disabled = false; }
    });
  }

  // Travel Map Sync (Đã đến / Muốn đến)
  const visitedBtn = document.getElementById('btn-marked-visited');
  const planningBtn = document.getElementById('btn-marked-planning');
  let currentMapData = { provinces: {} };

  function normalizeProvName(name) {
    if (!name) return '';
    return name.toLowerCase()
      .replace(/^(tỉnh|thành phố|tp\.?)\s+/i, '')
      .trim();
  }

  function redirectToLoginForAction() {
    const target = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login.html?redirect=${encodeURIComponent(target)}`);
  }

  function getCanonicalMapCode() {
    if (destination.map_code) return destination.map_code;
    if (window.VietnamAdmin2025?.resolveCode) {
      return window.VietnamAdmin2025.resolveCode(destination.name) || destination.name;
    }
    return destination.name;
  }

  async function loadMapData() {
    if (!currentUser) {
      currentMapData = { provinces: {} };
      updateMapButtonsUI();
      return;
    }
    try {
      const res = await API.travelMap.get();
      if (res && res.data) currentMapData = res.data;
    } catch (e) {
      console.debug('Failed to load travel map data', e);
    }
    updateMapButtonsUI();
  }

  function getMatchingProvinceKey() {
    if (!currentMapData.provinces) currentMapData.provinces = {};
    const canonical = getCanonicalMapCode();
    if (currentMapData.provinces[canonical]) return canonical;
    const destNorm = normalizeProvName(destination.name);
    for (const key of Object.keys(currentMapData.provinces)) {
      if (normalizeProvName(key) === destNorm) return key;
    }
    return canonical;
  }

  function updateMapButtonsUI() {
    const key = getMatchingProvinceKey();
    const provInfo = currentMapData.provinces?.[key];
    const status = provInfo?.status || null;

    if (visitedBtn) {
      if (status === 'visited') {
        visitedBtn.style.background = '#10b981';
        visitedBtn.style.color = '#ffffff';
        visitedBtn.style.borderColor = '#10b981';
      } else {
        visitedBtn.style.background = '';
        visitedBtn.style.color = '';
        visitedBtn.style.borderColor = '';
      }
    }

    if (planningBtn) {
      if (status === 'planning') {
        planningBtn.style.background = '#f59e0b';
        planningBtn.style.color = '#ffffff';
        planningBtn.style.borderColor = '#f59e0b';
      } else {
        planningBtn.style.background = '';
        planningBtn.style.color = '';
        planningBtn.style.borderColor = '';
      }
    }
  }

  async function saveMapStatus(newStatus) {
    if (!currentUser || !API.auth.getToken()) {
      redirectToLoginForAction();
      return;
    }
    const canonicalCode = getCanonicalMapCode();
    const existingKey = getMatchingProvinceKey();
    if (!currentMapData.provinces) currentMapData.provinces = {};

    const isTogglingOff = currentMapData.provinces[existingKey]?.status === newStatus;
    try {
      if (isTogglingOff) {
        await API.travelMap.remove(canonicalCode);
        delete currentMapData.provinces[existingKey];
        delete currentMapData.provinces[canonicalCode];
      } else {
        const entry = {
          status: newStatus,
          visited_date: newStatus === 'visited' ? new Date().toISOString().split('T')[0] : null,
          notes: `Đánh dấu từ trang ${destination.name}`
        };
        await API.travelMap.update(canonicalCode, entry);
        if (existingKey !== canonicalCode) delete currentMapData.provinces[existingKey];
        currentMapData.provinces[canonicalCode] = {
          status: newStatus,
          visitedAt: entry.visited_date,
          note: entry.notes
        };
      }
      updateMapButtonsUI();
      const actionLabel = currentMapData.provinces[canonicalCode]?.status === 'visited'
        ? `Đã đánh dấu "${destination.name}" là ĐÃ ĐẾN trên Bản đồ!`
        : currentMapData.provinces[canonicalCode]?.status === 'planning'
          ? `Đã thêm "${destination.name}" vào danh sách MUỐN ĐẾN!`
          : `Đã bỏ đánh dấu "${destination.name}" trên Bản đồ.`;
      window.appAlert?.(actionLabel, 'success');
    } catch (err) {
      console.error('Error saving map:', err);
      window.toast?.error ? window.toast.error('Không thể cập nhật Bản đồ của tôi.') : null;
    }
  }

  if (visitedBtn) visitedBtn.addEventListener('click', () => saveMapStatus('visited'));
  if (planningBtn) planningBtn.addEventListener('click', () => saveMapStatus('planning'));
  loadMapData();

  // Add to Trip Modal
  const addToTripBtn = document.getElementById('btn-add-to-trip');
  const tripModal = document.getElementById('modal-add-to-trip');
  const closeTripModalBtn = document.getElementById('btn-close-trip-modal');
  const cancelAddTripBtn = document.getElementById('btn-cancel-add-trip');
  const createPlanningTripBtn = document.getElementById('btn-create-planning-trip');
  const modalTripSelect = document.getElementById('modal-trip-select');
  const modalDaySelect = document.getElementById('modal-trip-day');
  const modalConfirmAddBtn = document.getElementById('btn-modal-confirm-add');
  const modalDestSpan = document.getElementById('modal-dest-name-span');
  const modalTripStatus = document.getElementById('modal-trip-status');
  const { newRequestId, planDays, withPlace } = window.TravelItinerary;
  const placeForTrip = {
    name: destination.name,
    id: destination.id ? `dest:${destination.id}` : null,
    destinationId: destination.id || null,
    url: window.location.pathname + window.location.search
  };
  let selectedTrip;
  let tripSelection = 0;
  let createRequestId;

  if (modalDestSpan) modalDestSpan.textContent = destination.name;

  async function loadTripDays() {
    const selection = ++tripSelection;
    selectedTrip = null;
    modalDaySelect.disabled = true;
    modalDaySelect.replaceChildren();
    modalConfirmAddBtn.disabled = true;
    modalTripStatus.textContent = '';
    if (!modalTripSelect.value) return;
    try {
      const trip = await API.trips.getById(modalTripSelect.value);
      if (selection !== tripSelection) return;
      if (!trip.isOwner) throw new Error('Bạn cần là chủ sở hữu để sửa chuyến đi.');
      selectedTrip = trip;
      if (trip.manualSchedule) modalTripStatus.textContent='Chọn ngày để mở lịch trình, chọn địa điểm và nhập giờ.';
      const choices = planDays(trip).map((day, index) => {
        const number = day.day || index + 1;
        return new Option([`Ngày ${number}`, window.formatDateVN(day.date)].filter(Boolean).join(' · '), String(number));
      });
      modalDaySelect.replaceChildren(...choices);
      modalDaySelect.disabled = false;
      modalConfirmAddBtn.disabled = false;
    } catch (error) {
      if (selection === tripSelection) modalTripStatus.textContent = error.message || 'Chưa tải được ngày trong chuyến đi.';
    }
  }
  modalTripSelect?.addEventListener('change', loadTripDays);

  if (addToTripBtn) {
    addToTripBtn.addEventListener('click', async () => {
      if (!API.auth.getToken()) {
        redirectToLoginForAction();
        return;
      }
      if (tripModal) tripModal.style.display = 'flex';
      modalTripSelect.replaceChildren(new Option('Đang tải chuyến đi…', ''));
      await loadTripDays();
      try {
        const { data: trips } = await API.request('/trips');
        modalTripSelect.replaceChildren(...(trips.length ? trips.map(trip => new Option(
          [trip.title || trip.destination, window.formatDateVN(trip.startDate)].filter(Boolean).join(' · '), trip.id
        )) : [new Option('Chưa có chuyến đi để chỉnh.', '')]));
        await loadTripDays();
      } catch (error) {
        modalTripSelect.replaceChildren(new Option('Chưa tải được danh sách chuyến đi.', ''));
        modalTripStatus.textContent = error.message || 'Vui lòng thử lại.';
      }
    });
  }

  if (closeTripModalBtn) {
    closeTripModalBtn.addEventListener('click', () => {
      if (tripModal) tripModal.style.display = 'none';
    });
  }

  if (cancelAddTripBtn) {
    cancelAddTripBtn.addEventListener('click', () => {
      if (tripModal) tripModal.style.display = 'none';
    });
  }

  if (createPlanningTripBtn) {
    createPlanningTripBtn.addEventListener('click', async () => {
      try {
        createPlanningTripBtn.disabled = true;
        createPlanningTripBtn.textContent = 'Đang lưu vào kế hoạch...';
        createRequestId ||= newRequestId();
        const response = await API.trips.create({
          title: `Khám phá ${destination.name}`,
          destination: destination.name,
          destinationId: placeForTrip.destinationId,
          placeId: placeForTrip.id,
          duration: 1,
          coverImage: destination.imageUrl || destination.image_url || destination.banner_url || '',
          days: withPlace(planDays({ duration: 1 }), placeForTrip, 1),
          requestId: createRequestId
        });
        const id = response.data?.id;
        if (!response.success || !Number.isSafeInteger(id) || id < 1) throw new Error('Máy chủ chưa trả mã chuyến đi hợp lệ.');
        window.location.assign(`/planner.html?id=${id}`);
      } catch (err) {
        modalTripStatus.textContent = err.message || 'Chưa tạo được chuyến đi.';
      } finally {
        createPlanningTripBtn.disabled = false;
        createPlanningTripBtn.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i> Tạo chuyến mới (Đang lên kế hoạch)';
      }
    });
  }

  if (modalConfirmAddBtn) {
    modalConfirmAddBtn.addEventListener('click', async () => {
      if (!selectedTrip || modalConfirmAddBtn.disabled) return;
      const trip = selectedTrip;
      const day = Number(modalDaySelect.value);
      modalConfirmAddBtn.disabled = true;
      modalTripSelect.disabled = true;
      modalDaySelect.disabled = true;
      try {
        if (trip.manualSchedule) {
          const params=new URLSearchParams({id:trip.id,addDay:day,province:destination.name});
          window.location.assign('/planner.html?'+params);
          return;
        }
        const original = planDays(trip);
        const days = withPlace(original, placeForTrip, day);
        if (days !== original) {
          const result = await API.trips.update(trip.id, { days, expectedDaysVersion: trip.daysVersion });
          if (!result.success) throw new Error('Chưa cập nhật được chuyến đi.');
        }
        if (tripModal) tripModal.style.display = 'none';
        window.toast?.success(`${destination.name} có trong lịch ngày ${day}.`);
      } catch (err) {
        await loadTripDays();
        if ([...modalDaySelect.options].some(option => Number(option.value) === day)) modalDaySelect.value = String(day);
        modalTripStatus.textContent = err.message || 'Chưa thêm được địa điểm vào ngày đã chọn.';
      } finally {
        modalTripSelect.disabled = false;
        modalDaySelect.disabled = !selectedTrip;
        modalConfirmAddBtn.disabled = !selectedTrip;
      }
    });
  }

  // ── 7. CHẾ ĐỘ WYSIWYG LIVE ADMIN EDITOR ────────────────────
  const stickyBar = document.getElementById('admin-sticky-edit-bar');
  const bottomSaveBox = document.getElementById('admin-bottom-save-container');

  function enterEditMode() {
    isEditMode = true;
    document.body.classList.add('is-admin-editing');

    // Hiển thị thanh công cụ sửa
    if (stickyBar) stickyBar.style.display = 'flex';
    if (bottomSaveBox) bottomSaveBox.style.display = 'block';

    if (editToggleBtn) {
      editToggleBtn.style.display = 'inline-flex';
      editToggleBtn.innerHTML = '<i class="fa-solid fa-wrench" aria-hidden="true"></i> Đang ở Chế độ Admin Sửa';
      editToggleBtn.style.background = '#0284c7';
      editToggleBtn.style.color = '#fff';
      editToggleBtn.style.borderColor = '#0284c7';
    }

    // Bật contenteditable trên các trường
    const editableElements = [
      bannerName, introOverview, secGeoLoc, secGeoTerrain, secGeoRivers, secGeoOrigin,
      factPop, factArea, factPlate, factPhone, factZip, factTerrain,
      secHistory, secCulture, secWeather, secTipsEl
    ].filter(Boolean);

    editableElements.forEach(el => {
      el.contentEditable = 'true';
    });

    // Rerender lists with edit controls
    renderCuisineSection();
    renderFestivalSection();
    renderAttractions();
    renderArticles();

    window.toast?.info ? window.toast.info('Đã bật chế độ sửa trực tiếp! Bạn có thể nhấp chuột gõ nội dung, đổi ảnh và nhấn Lưu ở cuối trang.') : null;
  }

  function exitEditMode() {
    isEditMode = false;
    document.body.classList.remove('is-admin-editing');
    if (stickyBar) stickyBar.style.display = 'none';
    if (bottomSaveBox) bottomSaveBox.style.display = 'none';
    if (editToggleBtn) {
      editToggleBtn.innerHTML = '<i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Chế độ Admin sửa';
      editToggleBtn.style.background = '#fef3c7';
      editToggleBtn.style.color = '#854d0e';
      editToggleBtn.style.borderColor = '#fde047';
    }
    [
      bannerName, introOverview, secGeoLoc, secGeoTerrain, secGeoRivers, secGeoOrigin,
      factPop, factArea, factPlate, factPhone, factZip, factTerrain,
      secHistory, secCulture, secWeather, secTipsEl
    ].filter(Boolean).forEach(el => {
      el.contentEditable = 'false';
    });
    renderCuisineSection();
    renderFestivalSection();
    renderAttractions();
    renderArticles();
  }

  // YÊU CẦU 3: Khi bấm thoát thì chuyển về trang admin-dashboard để chọn tỉnh khác
  function exitToAdminDashboard() {
    window.location.href = '/admin-dashboard.html#destinations';
  }

  // Đổi ảnh Banner phong cảnh lớn
  document.getElementById('sticky-btn-banner')?.addEventListener('click', async () => {
    const picked = await pickImageWithLibrary({
      title: `Đổi ảnh Banner cho ${destination.name}`,
      currentUrl: currentBanner
    });
    if (picked) {
      currentBanner = picked;
      if (heroEl) heroEl.style.backgroundImage = `url('${currentBanner}')`;
      if (typeof renderGallery === 'function') renderGallery();
      window.toast?.success ? window.toast.success('Đã cập nhật ảnh bìa Banner! Nhớ bấm Lưu thay đổi.') : null;
    }
  });

  // Đổi ảnh đại diện thẻ tỉnh (hiển thị trên Trang chủ & Khám phá)
  document.getElementById('sticky-btn-thumb')?.addEventListener('click', async () => {
    const picked = await pickImageWithLibrary({
      title: `Đổi ảnh thẻ đại diện cho ${destination.name}`,
      currentUrl: currentImage
    });
    if (picked) {
      currentImage = picked;
      if (typeof renderGallery === 'function') renderGallery();
      window.toast?.success ? window.toast.success('Đã cập nhật ảnh đại diện tỉnh! Nhớ bấm Lưu thay đổi.') : null;
    }
  });

  document.getElementById('sticky-btn-exit')?.addEventListener('click', exitToAdminDashboard);
  document.getElementById('btn-admin-cancel-bottom')?.addEventListener('click', exitToAdminDashboard);

  // Xử lý LƯU TẤT CẢ THAY ĐỔI
  async function saveAllChanges() {
    const saveBtns = [
      document.getElementById('sticky-btn-save'),
      document.getElementById('btn-admin-save-bottom')
    ].filter(Boolean);

    saveBtns.forEach(btn => {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang lưu...';
    });

    // 1. Thu thập dữ liệu từ các section
    const updatedName = bannerName ? bannerName.innerText.trim() : destination.name;
    const updatedLead = introOverview ? introOverview.innerText.trim() : sections.lead;
    const updatedLoc = secGeoLoc ? secGeoLoc.innerText.trim() : sections.geography?.location;
    const updatedTerrain = secGeoTerrain ? secGeoTerrain.innerText.trim() : sections.geography?.terrain;
    const updatedRivers = secGeoRivers ? secGeoRivers.innerText.trim() : sections.geography?.rivers;
    const updatedOrigin = secGeoOrigin ? secGeoOrigin.innerText.trim() : sections.geography?.origin;

    const updatedPop = factPop ? factPop.innerText.trim() : facts.population;
    const updatedArea = factArea ? factArea.innerText.trim() : facts.area;
    const updatedPlate = factPlate ? factPlate.innerText.trim() : facts.licensePlate;
    const updatedPhone = factPhone ? factPhone.innerText.trim() : facts.phoneCode;
    const updatedZip = factZip ? factZip.innerText.trim() : facts.postalCode;
    const updatedTerrainType = factTerrain ? factTerrain.innerText.trim() : facts.terrain;

    const updatedHistory = secHistory ? secHistory.innerText.trim() : sections.history;
    const updatedCulture = secCulture ? secCulture.innerText.trim() : sections.culture;
    const updatedWeather = secWeather ? secWeather.innerText.trim() : sections.weather;
    const updatedTips = (() => {
      if (!secTipsEl) return sections.travelTips;
      const tipCards = secTipsEl.querySelectorAll('.travel-tip-card');
      if (tipCards.length > 0) {
        return Array.from(tipCards).map(card => {
          const heading = card.querySelector('h4')?.innerText.trim() || '';
          const bodyPs = Array.from(card.querySelectorAll('div:last-child p')).map(p => p.innerText.trim()).filter(Boolean).join('\n');
          return [heading, bodyPs].filter(Boolean).join('\n');
        }).join('\n\n');
      }
      return secTipsEl.innerText.trim();
    })();

    // Scrape cuisines (preserving group metadata)
    const scrapedCuisines = [];
    currentCuisineList.forEach((c, idx) => {
      const nameEl = document.getElementById(`cuis-name-${idx}`);
      const descEl = document.getElementById(`cuis-desc-${idx}`);
      scrapedCuisines.push({
        ...(c && typeof c === 'object' ? c : {}),
        name: nameEl ? nameEl.innerText.trim() : c.name,
        desc: descEl ? descEl.innerText.trim() : c.desc
      });
    });

    // Scrape festivals
    const scrapedFestivals = [];
    currentFestivalList.forEach((f, idx) => {
      const nameEl = document.getElementById(`fest-name-${idx}`);
      const descEl = document.getElementById(`fest-desc-${idx}`);
      scrapedFestivals.push({
        ...(f || {}),
        name: nameEl ? nameEl.innerText.trim() : f.name,
        desc: descEl ? descEl.innerText.trim() : f.desc
      });
    });

    // Scrape attractions (preserve filtered-out cards & metadata like tourismTypes, lat, lng, placeId)
    // Pending user contributions live strictly in candidate_places until approved.
    const scrapedAttractions = currentAttractions
      .filter(att => att?.moderationStatus !== 'pending')
      .map(att => {
        const idx = currentAttractions.indexOf(att);
        const nameEl = document.getElementById(`att-name-${idx}`);
        const addrEl = document.getElementById(`att-addr-${idx}`);
        const descEl = document.getElementById(`att-desc-${idx}`);
        const imgEl = document.getElementById(`att-img-${idx}`);
        return {
          ...(att && typeof att === 'object' ? att : {}),
          name: nameEl ? nameEl.innerText.trim() : att?.name || '',
          address: addrEl ? addrEl.innerText.trim() : att?.address || '',
          price: att?.price || 'Tham quan tự do',
          image: att?.image || (!att.contributed && imgEl?.getAttribute('src')) || '',
          desc: descEl ? descEl.innerText.trim() : att?.desc || '',
          tourismTypes: getAttractionTypes(att)
        };
      });

    // Province editing must never persist a copy of a moderated community card.
    const scrapedArticles = currentArticles.map((article,i) => {
      const index = i + provinceExplorePosts.length;
      const card = document.getElementById('art-title-' + index)?.closest('.province-article-card');
      if (!card || card.dataset.postId) return article;
      return {...article,
        title:card.querySelector('.article-title')?.textContent.trim() || article.title,
        summary:card.querySelector('[id^="art-summary-"]')?.textContent.trim() || article.summary
      };
    });

    const updatedSections = {
      ...sections,
      lead: updatedLead,
      geography: {
        ...(sections.geography || {}),
        location: updatedLoc,
        terrain: updatedTerrain,
        rivers: updatedRivers,
        origin: updatedOrigin
      },
      facts: {
        ...facts,
        population: updatedPop,
        area: updatedArea,
        terrain: updatedTerrainType,
        elevation: facts.elevation || 'Thay đổi theo khu vực',
        licensePlate: updatedPlate,
        phoneCode: updatedPhone,
        postalCode: updatedZip
      },
      history: updatedHistory,
      culture: updatedCulture,
      weather: updatedWeather,
      cuisine: scrapedCuisines,
      festivals: scrapedFestivals,
      travelTips: updatedTips
    };

    const payload = {
      name: updatedName,
      overview: updatedLead,
      description: `${updatedLead}\n\n${updatedHistory}\n\n${updatedCulture}`,
      population: updatedPop,
      area: updatedArea,
      license_plate: updatedPlate,
      phone_code: updatedPhone,
      postal_code: updatedZip,
      banner_url: currentBanner,
      image_url: currentImage,
      cuisine: scrapedCuisines.map(c => c.name),
      attractions: scrapedAttractions,
      articles: scrapedArticles.length > 0 ? scrapedArticles : currentArticles,
      highlights: scrapedAttractions.map(a => a.name).filter(Boolean),
      sections: updatedSections
    };

    try {
      // Gửi PUT API cập nhật database
      await API.admin.updateDestination(destination.id, payload);

      // Cập nhật bộ nhớ cục bộ
      destination = { ...destination, ...payload };
      sections = updatedSections;
      currentCuisineList = scrapedCuisines;
      currentFestivalList = scrapedFestivals;
      currentAttractions = [...scrapedAttractions, ...currentAttractions.filter(att => att?.moderationStatus === 'pending')];
      currentArticles = payload.articles;

      window.appAlert?.('Đã lưu tất cả thay đổi thành công vào hệ thống!', 'success');
    } catch (err) {
      console.error('Save error:', err);
      window.appAlert?.('Không thể lưu thay đổi: ' + (err.message || 'Lỗi hệ thống'), 'error');
    } finally {
      saveBtns.forEach(btn => {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-regular fa-floppy-disk" aria-hidden="true"></i> LƯU THAY ĐỔI';
      });
      const bottomSaveBtn = document.getElementById('btn-admin-save-bottom');
      if (bottomSaveBtn) bottomSaveBtn.innerHTML = '<i class="fa-regular fa-floppy-disk" aria-hidden="true"></i> Lưu tất cả thay đổi';
    }
  }

  document.getElementById('sticky-btn-save')?.addEventListener('click', saveAllChanges);
  document.getElementById('btn-admin-save-bottom')?.addEventListener('click', saveAllChanges);

  // Kích hoạt chế độ sửa nếu có tham số ?edit=true trên URL
  if (isEditMode) {
    enterEditMode();
  }
});
