/**
 * Travel Trip - My Travel Map (Vietnam-only, 34 canonical provinces/cities after 2025 reform)
 * - Strictly 34 official provinces/cities (NQ 202/2025/QH15 & QĐ 19/2025/QĐ-TTg) + Hoàng Sa & Trường Sa
 * - Zero World tab/mode/storage/GeoJSON
 * - Canonical code normalization & deduplication so stat counters, filter pills, and sidebar list NEVER mismatch
 * - Account-isolated via authenticated /api/travel-map (plus public read-only ?share=<token>)
 */

(function () {
  'use strict';

  const Admin = window.VietnamAdmin2025;

  function norm(str) {
    if (Admin?.normalize) return Admin.normalize(str);
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function normalizeRegionLabel(rawRegion) {
    const clean = String(rawRegion || '').replace(/^Miền\s+/i, '').trim();
    if (clean === 'Bắc') return 'Miền Bắc';
    if (clean === 'Trung') return 'Miền Trung';
    if (clean === 'Nam') return 'Miền Nam';
    return String(rawRegion || '').trim() || 'Chưa phân vùng';
  }

  const VIETNAM_PROVINCES = (Admin?.UNITS || []).map(u => {
    const formerList = (u.former || u.formerUnits || [])
      .map(f => (typeof f === 'string' ? f : f?.name))
      .filter(Boolean);
    const formerAliases = (u.former || u.formerUnits || []).flatMap(f => {
      if (!f || typeof f === 'string') return [norm(f)];
      return [norm(f.name), f.code, norm(f.legacyMap)].filter(Boolean);
    });
    return {
      code: u.mapCode,
      adminCode: u.adminCode,
      name: u.name,
      officialName: u.officialName,
      region: normalizeRegionLabel(u.region),
      destId: u.destinationId,
      formerUnits: formerList,
      aliases: [...new Set([
        norm(u.name),
        norm(u.officialName),
        ...(u.aliases || []).map(norm),
        ...formerAliases,
        u.adminCode,
        norm(u.mapCode)
      ].filter(Boolean))]
    };
  });

  const VALID_CODES = new Set(VIETNAM_PROVINCES.map(p => p.code));
  const PROVINCE_BY_CODE = new Map(VIETNAM_PROVINCES.map(p => [p.code, p]));

  function canonicalizeCode(rawCode) {
    if (!rawCode) return null;
    if (VALID_CODES.has(rawCode)) return rawCode;
    const resolvedByAdmin = Admin?.resolve?.(rawCode)?.unit?.mapCode || Admin?.resolveCode?.(rawCode);
    if (resolvedByAdmin && VALID_CODES.has(resolvedByAdmin)) return resolvedByAdmin;
    const key = norm(rawCode).replace(/^(?:tinh|thanh pho|tp)\s+/, '');
    const hit = VIETNAM_PROVINCES.find(p => p.aliases.includes(key));
    return hit ? hit.code : null;
  }

  function normalizeMapPayload(raw = {}) {
    const statusByCode = new Map();
    const details = {};

    const applyEntry = (rawCode, status, detail = {}) => {
      const code = canonicalizeCode(rawCode);
      if (!code || !['visited', 'planning'].includes(status)) return;
      const existingStatus = statusByCode.get(code);
      const finalStatus = (existingStatus === 'visited' || status === 'visited') ? 'visited' : 'planning';
      statusByCode.set(code, finalStatus);
      const prev = details[code] || {};
      const mergedNote = [...new Set([prev.notes, detail.notes || detail.note].map(s => String(s || '').trim()).filter(Boolean))].join(' | ') || null;
      details[code] = {
        status: finalStatus,
        visitedDate: prev.visitedDate || detail.visitedDate || detail.visitedAt || null,
        notes: mergedNote
      };
    };

    const rawDetails = raw.details || raw.provinces || {};
    for (const [k, v] of Object.entries(rawDetails)) {
      if (v && v.status) applyEntry(k, v.status, v);
    }
    for (const code of (raw.visited || [])) applyEntry(code, 'visited', rawDetails[code]);
    for (const code of (raw.planning || [])) applyEntry(code, 'planning', rawDetails[code]);

    const visited = [];
    const planning = [];
    for (const [code, status] of statusByCode.entries()) {
      if (status === 'visited') visited.push(code);
      else if (status === 'planning') planning.push(code);
    }
    return { visited, planning, details };
  }

  class MyTravelMapApp {
    constructor() {
      this.activeStatusFilter = 'all'; // 'all' | 'visited' | 'planning' | 'unmarked'
      this.activeRegionFilter = 'all'; // 'all' | 'north' | 'central' | 'south'
      this.searchQuery = '';
      this.pendingStatus = 'visited';

      this.isSharedView = false;
      this.shareToken = null;
      this.shareData = null;

      this.userMapData = { visited: [], planning: [], details: {} };
      this.selectedProvince = null;
      this.map = null;
      this.geoJsonLayer = null;
      this.provinceLayers = {};

      this.init();
    }

    async init() {
      // Remove any legacy world scope state silently
      try {
        localStorage.removeItem('traveltrip_guest_world_map');
        localStorage.removeItem('travel_map_scope');
      } catch {}

      const urlParams = new URLSearchParams(window.location.search);
      this.shareToken = (urlParams.get('share') || '').trim() || null;
      this.isSharedView = Boolean(this.shareToken);

      // Ignore any legacy ?scope=world parameter
      if (urlParams.has('scope')) {
        urlParams.delete('scope');
        const qs = urlParams.toString();
        history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
      }

      if (!this.isSharedView && (!API.auth.getCurrentUser() || !API.auth.getToken())) {
        window.location.replace('/login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search));
        return;
      }

      const guestAlert = document.getElementById('guest-alert');
      if (guestAlert) guestAlert.style.display = 'none';

      this.initLeafletMap();
      this.bindDOMEvents();

      await this.loadMapData();
      await this.loadGeoJsonData();

      this.updateStatsUI();
      this.renderSidebarList();
    }

    initLeafletMap() {
      const container = document.getElementById('travel-map-container');
      if (!container || typeof L === 'undefined') return;

      this.map = L.map('travel-map-container', {
        center: [16.0, 107.5],
        zoom: 6,
        minZoom: 5,
        maxZoom: 14,
        zoomControl: true,
        attributionControl: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(this.map);

      window.addEventListener('themechange', () => this.updateMapStyles());
    }

    async loadGeoJsonData() {
      try {
        const res = await fetch('/vietnam-provinces.geojson');
        const geojsonData = await res.json();

        if (this.geoJsonLayer) this.map.removeLayer(this.geoJsonLayer);
        this.provinceLayers = {};

        this.geoJsonLayer = L.geoJSON(geojsonData, {
          style: (feature) => this.getFeatureStyle(feature),
          onEachFeature: (feature, layer) => {
            const mapped = this.matchFeature(feature);
            if (!mapped) return;
            this.provinceLayers[mapped.code] = layer;

            const status = this.getProvinceStatus(mapped.code);
            const statusText = status === 'visited'
              ? '<i class="fa-regular fa-flag" aria-hidden="true"></i> Đã đến'
              : (status === 'planning'
                ? '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> Muốn đến'
                : '<i class="fa-regular fa-clock" aria-hidden="true"></i> Chưa đến');
            const formerSub = mapped.formerUnits.length > 1
              ? `<br><span style="font-size:10.5px;opacity:0.8;">Gồm: ${escapeHtml(mapped.formerUnits.join(', '))}</span>`
              : '';
            layer.bindTooltip(`<strong>${escapeHtml(mapped.name)}</strong><br><span style="font-size:11px;">${statusText}</span>${formerSub}`, {
              className: 'map-province-tooltip',
              direction: 'top',
              sticky: true
            });

            layer.on({
              mouseover: (e) => this.onFeatureHover(e, mapped),
              mouseout: (e) => this.onFeatureLeave(e, mapped),
              click: (e) => {
                L.DomEvent.stopPropagation(e);
                this.openProvinceModal(mapped);
              }
            });
          }
        }).addTo(this.map);

        this.map.fitBounds(this.geoJsonLayer.getBounds(), { padding: [20, 20] });
      } catch (err) {
        console.error('Error loading Vietnam GeoJSON:', err);
        window.toast?.error?.('Không thể tải dữ liệu bản đồ Việt Nam.');
      }
    }

    matchFeature(feature) {
      const props = feature?.properties || {};
      const code = canonicalizeCode(props.map_code || props.admin_code || props.Name || props.name);
      return code ? PROVINCE_BY_CODE.get(code) : null;
    }

    getProvinceStatus(code) {
      if (this.userMapData.visited.includes(code)) return 'visited';
      if (this.userMapData.planning.includes(code)) return 'planning';
      return 'unmarked';
    }

    getFeatureStyle(feature) {
      const mapped = this.matchFeature(feature);
      const status = mapped ? this.getProvinceStatus(mapped.code) : 'unmarked';
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      if (status === 'visited') {
        return { fillColor: '#10B981', fillOpacity: 0.82, color: '#059669', weight: 1.5 };
      }
      if (status === 'planning') {
        return { fillColor: '#F59E0B', fillOpacity: 0.82, color: '#D97706', weight: 1.5 };
      }
      return {
        fillColor: isDark ? '#1E293B' : '#E2E8F0',
        fillOpacity: 0.65,
        color: isDark ? '#334155' : '#CBD5E1',
        weight: 1
      };
    }

    onFeatureHover(e, mapped) {
      const layer = e.target;
      layer.setStyle({ weight: 2.5, color: '#0F766E' });
      if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) layer.bringToFront();

      const itemEl = document.getElementById(`sidebar-item-${mapped.code}`);
      if (itemEl) {
        itemEl.classList.add('selected');
        itemEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    onFeatureLeave(e, mapped) {
      if (this.geoJsonLayer) this.geoJsonLayer.resetStyle(e.target);
      const itemEl = document.getElementById(`sidebar-item-${mapped.code}`);
      if (itemEl) itemEl.classList.remove('selected');
    }

    updateMapStyles() {
      if (!this.geoJsonLayer) return;
      this.geoJsonLayer.eachLayer(layer => {
        if (!layer.feature) return;
        layer.setStyle(this.getFeatureStyle(layer.feature));
        const mapped = this.matchFeature(layer.feature);
        if (mapped) {
          const status = this.getProvinceStatus(mapped.code);
          const statusText = status === 'visited'
            ? '<i class="fa-regular fa-flag" aria-hidden="true"></i> Đã đến'
            : (status === 'planning'
              ? '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> Muốn đến'
              : '<i class="fa-regular fa-clock" aria-hidden="true"></i> Chưa đến');
          const formerSub = mapped.formerUnits.length > 1
            ? `<br><span style="font-size:10.5px;opacity:0.8;">Gồm: ${escapeHtml(mapped.formerUnits.join(', '))}</span>`
            : '';
          layer.setTooltipContent(`<strong>${escapeHtml(mapped.name)}</strong><br><span style="font-size:11px;">${statusText}</span>${formerSub}`);
        }
      });
    }

    async loadMapData() {
      this.userMapData = { visited: [], planning: [], details: {} };

      if (this.isSharedView && this.shareToken) {
        try {
          const shared = await API.travelMap.getShared(this.shareToken);
          this.shareData = shared;
          this.userMapData = normalizeMapPayload(shared);

          const banner = document.getElementById('shared-banner');
          const ownerEl = document.getElementById('shared-owner-name');
          if (banner) banner.style.display = 'flex';
          if (ownerEl) ownerEl.textContent = shared.ownerName || 'Thành viên Travel Trip';
          const shareBtn = document.getElementById('btn-share-modal');
          if (shareBtn) shareBtn.style.display = 'none';
          return;
        } catch (err) {
          console.error('Shared map load failed:', err);
          window.toast?.error?.('Link chia sẻ không hợp lệ hoặc đã bị thu hồi.');
          return;
        }
      }

      try {
        const mapRes = await API.travelMap.get();
        this.userMapData = normalizeMapPayload(mapRes);
      } catch (err) {
        if (err?.status === 401) {
          API.auth.clearClientState();
          window.location.replace('/login.html?redirect=' + encodeURIComponent(window.location.pathname));
          return;
        }
        console.error('Travel map load failed:', err);
        window.toast?.error?.('Không thể tải dữ liệu Bản đồ của tôi từ máy chủ.');
      }
    }

    async persistProvinceChange(rawCode, newStatus, visitedDate = null, notes = null) {
      if (this.isSharedView) {
        window.toast?.warning?.('Bản đồ chia sẻ ở chế độ chỉ đọc.');
        return false;
      }

      const code = canonicalizeCode(rawCode);
      if (!code) return false;

      try {
        if (newStatus === 'unmarked') {
          await API.travelMap.removeProvince(code);
        } else {
          await API.travelMap.saveProvince(code, newStatus, visitedDate || null, notes || null);
        }
      } catch (err) {
        console.error('Error persisting travel map:', err);
        window.toast?.error?.(err?.message || 'Không thể lưu thay đổi lên máy chủ.');
        return false;
      }

      this.userMapData.visited = this.userMapData.visited.filter(c => c !== code);
      this.userMapData.planning = this.userMapData.planning.filter(c => c !== code);

      if (newStatus === 'visited') this.userMapData.visited.push(code);
      else if (newStatus === 'planning') this.userMapData.planning.push(code);

      if (newStatus === 'unmarked') {
        delete this.userMapData.details[code];
      } else {
        this.userMapData.details[code] = {
          status: newStatus,
          visitedDate: visitedDate || null,
          notes: notes || null
        };
      }

      this.updateMapStyles();
      this.updateStatsUI();
      this.renderSidebarList();
      return true;
    }

    // ── Single source of truth for stats, pills, and sidebar counts ──
    computeStats() {
      const total = VIETNAM_PROVINCES.length; // 34
      let visitedCount = 0;
      let planningCount = 0;
      let unmarkedCount = 0;

      for (const p of VIETNAM_PROVINCES) {
        const st = this.getProvinceStatus(p.code);
        if (st === 'visited') visitedCount++;
        else if (st === 'planning') planningCount++;
        else unmarkedCount++;
      }
      const remainingToVisit = Math.max(0, total - visitedCount);
      const percentage = Math.round((visitedCount / total) * 100);
      return { total, visitedCount, planningCount, unmarkedCount, remainingToVisit, percentage };
    }

    updateStatsUI() {
      const { total, visitedCount, planningCount, unmarkedCount, remainingToVisit, percentage } = this.computeStats();

      const elVisited = document.getElementById('stat-visited');
      const elPlanning = document.getElementById('stat-planning');
      const elPercent = document.getElementById('stat-percentage');
      const elRemaining = document.getElementById('stat-remaining');

      if (elVisited) elVisited.textContent = visitedCount;
      if (elPlanning) elPlanning.textContent = planningCount;
      if (elPercent) elPercent.textContent = `${percentage}%`;
      if (elRemaining) elRemaining.textContent = remainingToVisit;

      const pillAll = document.getElementById('count-pill-all');
      const pillVis = document.getElementById('count-pill-visited');
      const pillPlan = document.getElementById('count-pill-planning');
      const pillUnmark = document.getElementById('count-pill-unmarked');
      const totalCount = document.getElementById('sidebar-total-count');

      if (pillAll) pillAll.textContent = total;
      if (pillVis) pillVis.textContent = visitedCount;
      if (pillPlan) pillPlan.textContent = planningCount;
      if (pillUnmark) pillUnmark.textContent = unmarkedCount;
      if (totalCount) totalCount.textContent = total;
    }

    clearSidebarFilters() {
      this.searchQuery = '';
      this.activeRegionFilter = 'all';
      this.activeStatusFilter = 'all';
      const searchInput = document.getElementById('sidebar-search-input');
      if (searchInput) searchInput.value = '';
      const selectRegion = document.getElementById('select-region');
      if (selectRegion) selectRegion.value = 'all';
      document.querySelectorAll('.sidebar-tab-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.filter === 'all');
      });
      this.renderSidebarList();
    }

    renderSidebarList() {
      const listEl = document.getElementById('province-scroll-list');
      if (!listEl) return;

      const cleanQuery = norm(this.searchQuery);
      let items = [...VIETNAM_PROVINCES];

      if (this.activeRegionFilter !== 'all') {
        const regionMap = { north: 'Miền Bắc', central: 'Miền Trung', south: 'Miền Nam' };
        const targetRegion = regionMap[this.activeRegionFilter];
        if (targetRegion) items = items.filter(p => p.region === targetRegion);
      }

      if (this.activeStatusFilter !== 'all') {
        items = items.filter(p => this.getProvinceStatus(p.code) === this.activeStatusFilter);
      }

      if (cleanQuery) {
        items = items.filter(p => {
          const cleanName = norm(p.name);
          return cleanName.includes(cleanQuery) || p.aliases.some(a => a.includes(cleanQuery));
        });
      }

      if (items.length === 0) {
        const filterNames = { visited: 'Đã đến', planning: 'Muốn đến', unmarked: 'Chưa đến', all: 'Tất cả' };
        const hasSearchOrRegion = Boolean(cleanQuery || this.activeRegionFilter !== 'all');
        const reasonText = cleanQuery
          ? `Không có tỉnh/thành nào khớp từ khóa “${escapeHtml(this.searchQuery)}” trong mục “${filterNames[this.activeStatusFilter] || 'Tất cả'}”.`
          : this.activeRegionFilter !== 'all'
            ? `Không có tỉnh/thành nào thuộc miền đã chọn trong mục “${filterNames[this.activeStatusFilter] || 'Tất cả'}”.`
            : `Chưa có tỉnh/thành nào trong mục “${filterNames[this.activeStatusFilter] || 'Tất cả'}”.`;

        listEl.innerHTML = `
          <div style="padding:28px 16px;text-align:center;color:var(--color-text-secondary);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:10px;">
            <div>${reasonText}</div>
            ${hasSearchOrRegion ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-clear-map-filters" style="border-radius:10px;">Xóa bộ lọc</button>' : ''}
          </div>
        `;
        document.getElementById('btn-clear-map-filters')?.addEventListener('click', () => this.clearSidebarFilters());
        return;
      }

      listEl.innerHTML = items.map(p => {
        const status = this.getProvinceStatus(p.code);
        const statusLabel = status === 'visited' ? 'Đã đến' : (status === 'planning' ? 'Muốn đến' : 'Chưa đến');
        const formerSub = p.formerUnits.length > 1
          ? ` · Gồm ${escapeHtml(p.formerUnits.join(', '))}`
          : '';
        return `
          <div class="province-list-item" id="sidebar-item-${p.code}" onclick="window.MyTravelMap.focusAndOpen('${p.code}')">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span class="status-badge-dot ${status}"></span>
              <div style="min-width:0;">
                <strong style="font-size:14px;color:var(--color-text-primary);display:block;">${escapeHtml(p.name)}</strong>
                <span style="font-size:11px;color:var(--color-text-tertiary);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Mã ${escapeHtml(p.adminCode)} · ${escapeHtml(p.region)}${formerSub}</span>
              </div>
            </div>
            <span style="font-size:12px;font-weight:600;flex-shrink:0;color:${status === 'visited' ? '#10B981' : (status === 'planning' ? '#F59E0B' : 'var(--color-text-tertiary)')};">
              ${statusLabel}
            </span>
          </div>
        `;
      }).join('');
    }

    focusAndOpen(code) {
      const province = PROVINCE_BY_CODE.get(code);
      if (!province) return;
      const layer = this.provinceLayers[code];
      if (layer && this.map) {
        this.map.fitBounds(layer.getBounds(), { padding: [40, 40], maxZoom: 8 });
      }
      this.openProvinceModal(province);
    }

    openProvinceModal(province) {
      this.selectedProvince = province;
      const modal = document.getElementById('province-modal-overlay');
      if (!modal) return;

      const nameEl = document.getElementById('modal-province-name');
      const regionEl = document.getElementById('modal-province-region');
      const dateInput = document.getElementById('modal-visit-date');
      const notesInput = document.getElementById('modal-notes');
      const linkDetail = document.getElementById('modal-link-detail');
      const linkPlan = document.getElementById('modal-link-plan');

      const detail = this.userMapData.details[province.code] || {};
      const formerText = province.formerUnits.length > 1 ? ` • Gồm: ${province.formerUnits.join(', ')}` : '';

      if (nameEl) nameEl.textContent = province.officialName || province.name;
      if (regionEl) regionEl.textContent = `${province.region} • Mã hành chính: ${province.adminCode}${formerText}`;
      if (dateInput) {
        dateInput.value = detail.visitedDate || '';
        dateInput.disabled = this.isSharedView;
      }
      if (notesInput) {
        notesInput.value = detail.notes || '';
        notesInput.disabled = this.isSharedView;
      }

      if (linkDetail) {
        linkDetail.href = `/destination-detail.html?id=${province.destId}`;
        linkDetail.style.display = 'inline-block';
      }
      if (linkPlan) {
        linkPlan.href = `/planner.html?destination=${encodeURIComponent(province.name)}`;
      }

      const currentStatus = this.getProvinceStatus(province.code);
      this.pendingStatus = currentStatus === 'unmarked' ? 'visited' : currentStatus;
      this.updateModalStatusButtons(currentStatus === 'unmarked' ? 'visited' : currentStatus);

      const btnSave = document.getElementById('modal-btn-save');
      const btnUnmark = document.getElementById('modal-btn-unmark');
      if (btnSave) btnSave.style.display = this.isSharedView ? 'none' : '';
      if (btnUnmark) btnUnmark.style.display = this.isSharedView ? 'none' : '';

      modal.classList.add('active');
    }

    updateModalStatusButtons(status) {
      const btnVis = document.getElementById('modal-btn-visited');
      const btnPlan = document.getElementById('modal-btn-planning');
      if (btnVis) {
        btnVis.style.background = status === 'visited' ? '#10B981' : 'transparent';
        btnVis.style.color = status === 'visited' ? '#fff' : '#10B981';
      }
      if (btnPlan) {
        btnPlan.style.background = status === 'planning' ? '#F59E0B' : 'transparent';
        btnPlan.style.color = status === 'planning' ? '#fff' : '#F59E0B';
      }
    }

    closeModal() {
      document.getElementById('province-modal-overlay')?.classList.remove('active');
      this.selectedProvince = null;
    }

    async openShareModal() {
      const modal = document.getElementById('share-modal-overlay');
      if (!modal) return;
      if (!API.auth.getCurrentUser()) {
        window.location.assign('/login.html?redirect=' + encodeURIComponent('/my-travel-map.html'));
        return;
      }
      const linkInput = document.getElementById('share-link-input');
      const chkNotes = document.getElementById('share-include-notes');
      try {
        const shareRes = await API.travelMap.createShare(false);
        if (shareRes.data && linkInput) {
          linkInput.value = `${window.location.origin}/my-travel-map.html?share=${shareRes.data.shareToken}`;
          if (chkNotes) chkNotes.checked = shareRes.data.includeNotes;
        }
      } catch (err) {
        console.error('Error fetching share status:', err);
      }
      modal.classList.add('active');
    }

    closeShareModal() {
      document.getElementById('share-modal-overlay')?.classList.remove('active');
    }

    closeImportModal() {
      document.getElementById('import-modal-overlay')?.classList.remove('active');
    }

    async exportMapPNG() {
      window.toast?.info?.('Đang tạo ảnh bản đồ Việt Nam chất lượng cao...');
      const canvas = document.getElementById('export-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const width = 1200;
      const height = 900;
      canvas.width = width;
      canvas.height = height;

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const bgColor = isDark ? '#0B1220' : '#F6F8FB';
      const cardBg = isDark ? '#131F30' : '#FFFFFF';
      const textColor = isDark ? '#E8EEF6' : '#14243A';
      const subColor = isDark ? '#A6B5C8' : '#526174';

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = cardBg;
      ctx.roundRect ? ctx.roundRect(40, 40, width - 80, 110, 16) : ctx.fillRect(40, 40, width - 80, 110);
      ctx.fill();

      ctx.font = 'bold 24px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#0F766E';
      ctx.fillText('Travel Trip • Bản Đồ Du Lịch Việt Nam (34 Tỉnh/Thành)', 70, 85);

      const currentUser = API.auth.getCurrentUser();
      const owner = this.shareData ? this.shareData.ownerName : (currentUser?.name || 'Thành viên Travel Trip');
      const today = new Date().toLocaleDateString('vi-VN');
      ctx.font = '14px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(`Hành trình của: ${owner} • Ngày xuất ảnh: ${today}`, 70, 115);

      const { visitedCount, planningCount, total, percentage } = this.computeStats();
      ctx.font = 'bold 20px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#10B981';
      ctx.fillText(`${visitedCount}/${total} Tỉnh/thành (${percentage}%)`, width - 310, 85);
      ctx.font = '13px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(`Muốn đến: ${planningCount} tỉnh/thành`, width - 310, 115);

      ctx.fillStyle = cardBg;
      ctx.roundRect ? ctx.roundRect(40, 170, width - 80, 680, 20) : ctx.fillRect(40, 170, width - 80, 680);
      ctx.fill();

      try {
        const res = await fetch('/vietnam-provinces.geojson');
        const geojson = await res.json();
        const minLng = 101.5, maxLng = 115.5, minLat = 7.5, maxLat = 24.0;
        const mapAreaW = width - 160, mapAreaH = 600, offsetX = 80, offsetY = 195;
        const project = (coord) => [
          offsetX + ((coord[0] - minLng) / (maxLng - minLng)) * mapAreaW,
          offsetY + ((maxLat - coord[1]) / (maxLat - minLat)) * mapAreaH
        ];

        geojson.features.forEach(feature => {
          const mapped = this.matchFeature(feature);
          const status = mapped ? this.getProvinceStatus(mapped.code) : 'unmarked';
          ctx.fillStyle = status === 'visited' ? '#10B981' : (status === 'planning' ? '#F59E0B' : (isDark ? '#1E293B' : '#E2E8F0'));
          ctx.strokeStyle = isDark ? '#334155' : '#CBD5E1';
          ctx.lineWidth = 1;
          const geom = feature.geometry;
          const polygons = geom.type === 'Polygon' ? [geom.coordinates] : (geom.type === 'MultiPolygon' ? geom.coordinates : []);
          polygons.forEach(polygon => {
            polygon.forEach(ring => {
              ctx.beginPath();
              ring.forEach((pt, idx) => {
                const [cx, cy] = project(pt);
                if (idx === 0) ctx.moveTo(cx, cy);
                else ctx.lineTo(cx, cy);
              });
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            });
          });
        });

        ctx.fillStyle = '#10B981'; ctx.fillRect(80, 810, 16, 16);
        ctx.fillStyle = textColor; ctx.font = '13px "Be Vietnam Pro", sans-serif'; ctx.fillText('Đã đến', 105, 824);
        ctx.fillStyle = '#F59E0B'; ctx.fillRect(200, 810, 16, 16);
        ctx.fillStyle = textColor; ctx.fillText('Muốn đến', 225, 824);
        ctx.fillStyle = isDark ? '#1E293B' : '#CBD5E1'; ctx.fillRect(330, 810, 16, 16);
        ctx.fillStyle = textColor; ctx.fillText('Chưa đến', 355, 824);
        ctx.fillStyle = subColor; ctx.font = '12px "Be Vietnam Pro", sans-serif';
        ctx.fillText('© Travel Trip - Bản đồ du lịch Việt Nam 34 tỉnh, thành phố', width - 410, 824);

        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `ban-do-viet-nam-travel-trip-${Date.now()}.png`;
        a.click();
        window.toast?.success?.('Đã tải ảnh bản đồ PNG thành công!');
      } catch (err) {
        console.error('Canvas export error:', err);
        window.toast?.error?.('Không thể tạo file ảnh bản đồ.');
      }
    }

    exportJSON() {
      const data = {
        title: 'Bản đồ du lịch Việt Nam · Travel Trip',
        version: '2.0.0',
        adminStandard: 'NQ 202/2025/QH15 & QĐ 19/2025/QĐ-TTg (34 tỉnh/thành)',
        exportedAt: new Date().toISOString(),
        vietnam: this.userMapData
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `travel-trip-vietnam-map-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.toast?.success?.('Đã sao lưu dữ liệu bản đồ thành công!');
    }

    bindDOMEvents() {
      const searchInput = document.getElementById('sidebar-search-input');
      searchInput?.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim();
        this.renderSidebarList();
      });

      const pills = document.querySelectorAll('.sidebar-tab-pill');
      pills.forEach(pill => {
        pill.addEventListener('click', () => {
          pills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          this.activeStatusFilter = pill.dataset.filter;
          this.renderSidebarList();
        });
      });

      const selectRegion = document.getElementById('select-region');
      selectRegion?.addEventListener('change', (e) => {
        this.activeRegionFilter = e.target.value;
        this.renderSidebarList();
        if (this.map) {
          if (this.activeRegionFilter === 'north') this.map.setView([21.2, 105.8], 7);
          else if (this.activeRegionFilter === 'central') this.map.setView([16.0, 107.5], 7);
          else if (this.activeRegionFilter === 'south') this.map.setView([10.5, 106.5], 7);
          else if (this.geoJsonLayer) this.map.fitBounds(this.geoJsonLayer.getBounds(), { padding: [20, 20] });
          else this.map.setView([16.0, 107.5], 6);
        }
      });

      document.getElementById('btn-reset-map')?.addEventListener('click', () => {
        if (this.map && this.geoJsonLayer) {
          this.map.fitBounds(this.geoJsonLayer.getBounds(), { padding: [20, 20] });
        }
      });

      document.getElementById('modal-btn-visited')?.addEventListener('click', () => {
        this.pendingStatus = 'visited';
        this.updateModalStatusButtons('visited');
      });

      document.getElementById('modal-btn-planning')?.addEventListener('click', () => {
        this.pendingStatus = 'planning';
        this.updateModalStatusButtons('planning');
      });

      document.getElementById('modal-btn-save')?.addEventListener('click', async () => {
        if (!this.selectedProvince) return;
        const dateVal = document.getElementById('modal-visit-date')?.value || null;
        const noteVal = document.getElementById('modal-notes')?.value.trim() || null;
        const ok = await this.persistProvinceChange(this.selectedProvince.code, this.pendingStatus, dateVal, noteVal);
        if (ok) {
          window.toast?.success?.(`Đã lưu trạng thái cho ${this.selectedProvince.name}`);
          this.closeModal();
        }
      });

      document.getElementById('modal-btn-unmark')?.addEventListener('click', async () => {
        if (!this.selectedProvince) return;
        const ok = await this.persistProvinceChange(this.selectedProvince.code, 'unmarked');
        if (ok) {
          window.toast?.info?.(`Đã bỏ đánh dấu ${this.selectedProvince.name}`);
          this.closeModal();
        }
      });

      document.getElementById('btn-export-png')?.addEventListener('click', () => this.exportMapPNG());
      document.getElementById('btn-export-json')?.addEventListener('click', () => this.exportJSON());
      document.getElementById('btn-share-modal')?.addEventListener('click', () => this.openShareModal());

      document.getElementById('btn-copy-share-link')?.addEventListener('click', () => {
        const input = document.getElementById('share-link-input');
        if (input?.value) {
          navigator.clipboard.writeText(input.value);
          window.toast?.success?.('Đã sao chép link chia sẻ vào bộ nhớ tạm!');
        }
      });

      document.getElementById('btn-create-share-link')?.addEventListener('click', async () => {
        const chk = document.getElementById('share-include-notes');
        try {
          const res = await API.travelMap.createShare(chk ? chk.checked : false);
          const input = document.getElementById('share-link-input');
          if (input && res.data) input.value = `${window.location.origin}/my-travel-map.html?share=${res.data.shareToken}`;
          window.toast?.success?.('Đã tạo liên kết chia sẻ mới!');
        } catch {
          window.toast?.error?.('Lỗi khi tạo liên kết chia sẻ');
        }
      });

      document.getElementById('btn-revoke-share-link')?.addEventListener('click', async () => {
        try {
          await API.travelMap.revokeShare();
          const input = document.getElementById('share-link-input');
          if (input) input.value = '';
          window.toast?.success?.('Đã thu hồi quyền chia sẻ công khai');
        } catch {
          window.toast?.error?.('Lỗi khi thu hồi liên kết chia sẻ');
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.MyTravelMap = new MyTravelMapApp();
  });
})();
