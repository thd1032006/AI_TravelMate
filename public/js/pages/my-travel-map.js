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
      this.shareTab = 'link';
      this.sharePostImages = [];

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
        minZoom: 3,
        zoomSnap: .25,
        scrollWheelZoom: false,
        maxZoom: 14,
        zoomControl: false,
        attributionControl: true
      });

      L.control.zoom({ position: 'topright', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(this.map);
      this.map.attributionControl.setPrefix(false);
      this.roads = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18, attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
      });
      this.markers = L.layerGroup().addTo(this.map);
      this.pinByCode = new Map();
      this.map.on('zoomend moveend resize', this.updatePins, this);
      this.map.on('locationfound', ({ latlng }) => {
        this.locationMarker?.remove();
        this.locationMarker = L.circleMarker(latlng, { radius: 8, color:'#fff', fillColor:'#1885c0', fillOpacity:1 })
          .bindTooltip('Vị trí của bạn').addTo(this.map);
        this.map.setView(latlng, 8);
      });
      this.map.on('locationerror', () => window.toast?.warning?.('Không lấy được vị trí. Kiểm tra quyền định vị trên thiết bị.'));
      const layers = document.getElementById('atlas-layers');
      const setLayer = on => {
        if (on) this.roads.addTo(this.map);
        else this.roads.remove();
        layers.setAttribute('aria-pressed', String(on));
        layers.title = on ? 'Ẩn lớp đường phố' : 'Bật lớp đường phố';
        layers.setAttribute('aria-label', layers.title);
        this.updateMapStyles();
      };
      this.roads.on('tileerror', () => {
        if (!this.map.hasLayer(this.roads)) return;
        setLayer(false);
        window.toast?.warning?.('Không tải được đường phố. Bản đồ tỉnh thành vẫn hoạt động.');
      });
      layers.addEventListener('click', () => setLayer(!this.map.hasLayer(this.roads)));
      document.getElementById('atlas-locate').addEventListener('click', () => this.map.locate({ timeout: 10000 }));
      const list = document.getElementById('atlas-sidebar');
      const atlas = document.querySelector('.atlas');
      list.addEventListener('click', () => {
        const folded = atlas.classList.toggle('is-folded');
        list.setAttribute('aria-expanded', String(!folded));
        list.title = folded ? 'Mở danh sách' : 'Thu gọn danh sách';
        list.setAttribute('aria-label', list.title);
        this.map.invalidateSize();
      });
      const expand = document.getElementById('atlas-expand');
      const resize = on => {
        atlas.classList.toggle('is-full', on);
        expand.setAttribute('aria-pressed', String(on));
        expand.title = on ? 'Thoát toàn màn hình' : 'Toàn màn hình';
        expand.setAttribute('aria-label', expand.title);
        this.map.invalidateSize();
      };
      expand.addEventListener('click', async () => {
        const on = !atlas.classList.contains('is-full');
        try {
          if (on) await document.documentElement.requestFullscreen?.();
          else if (document.fullscreenElement) await document.exitFullscreen();
        } catch { /* CSS expansion is also available in embedded browsers. */ }
        resize(on);
      });
      document.addEventListener('fullscreenchange', () => resize(Boolean(document.fullscreenElement)));
      document.addEventListener('keydown', event => {
        if (event.key === 'Tab' && this.selectedProvince) {
          const dialog = document.getElementById('province-detail-modal');
          const controls = Array.from(dialog.querySelectorAll('button:enabled,a,input:enabled,textarea:enabled')).filter(el => el.getClientRects().length);
          const first = controls[0];
          const last = controls.at(-1);
          if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }
        if (event.key !== 'Escape') return;
        if (this.selectedProvince) this.closeModal();
        else if (!document.fullscreenElement && atlas.classList.contains('is-full')) resize(false);
      });

      this.mapResize = new ResizeObserver(() => {
        this.map.invalidateSize({ animate:false });
        if (this.geoJsonLayer && this.activeRegionFilter === 'all' && !this.selectedProvince) this.fitVietnam();
      });
      this.mapResize.observe(container);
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

        this.fitVietnam();
        for (const feature of geojsonData.features) {
          const code = feature.properties.admin_code;
          if (!['48', '56'].includes(code) || feature.geometry.type !== 'MultiPolygon') continue;
          // Label the actual offshore island groups included in the project geometry.
          const offshore = feature.geometry.coordinates.flat(2).filter(([lng]) => lng > 111);
          if (!offshore.length) continue;
          const bounds = L.latLngBounds(offshore.map(([lng, lat]) => [lat, lng]));
          const name = code === '48' ? 'QĐ. Hoàng Sa' : 'QĐ. Trường Sa';
          L.tooltip({ permanent:true, interactive:false, direction:'center', className:'atlas-island' })
            .setLatLng(bounds.getCenter()).setContent(name + '<br>(Việt Nam)').addTo(this.map);
        }
        this.updatePins();
      } catch (err) {
        console.error('Error loading Vietnam GeoJSON:', err);
        window.toast?.error?.('Không thể tải dữ liệu bản đồ Việt Nam.');
      }
    }

    fitVietnam() {
      if (!this.map || !this.geoJsonLayer) return;
      this.map.fitBounds(this.geoJsonLayer.getBounds(), { paddingTopLeft:[18,18], paddingBottomRight:[52,62], animate:false });
    }

    updatePins() {
      if (!this.markers || !this.geoJsonLayer) return;
      const map = this.map, size = map.getSize();
      const active = this.selectedProvince?.code;
      const width = 22, height = 28, gap = 4;
      const occupied = [], keep = new Set();
      const provinces = [...VIETNAM_PROVINCES].sort((a,b) =>
        Number(b.code === active) - Number(a.code === active) || a.code.localeCompare(b.code));
      for (const p of provinces) {
        const status = this.getProvinceStatus(p.code);
        const anchor = window.provinceAnchors?.[p.code];
        if (!this.provinceLayers[p.code] || status === 'unmarked' || !anchor) continue;
        const [lng,lat] = anchor.point;
        const pos = L.latLng(lat,lng);
        const {x,y} = map.latLngToContainerPoint(pos);
        // Approximate on-screen clearance from the nearest coastline, border or hole.
        const metresPerPixel = 40075017 * Math.cos(lat * Math.PI / 180) / map.options.crs.scale(map.getZoom());
        if (map.getZoom() < 6 || anchor.radius < width/2 * metresPerPixel ||
            x < width/2 || x > size.x-width/2 || y < height || y > size.y) continue;
        if (occupied.some(pt=>Math.abs(pt.x-x)<width+gap && Math.abs(pt.y-y)<height+gap)) continue;
        occupied.push({x,y});
        keep.add(p.code);
        const existing = this.pinByCode.get(p.code);
        if (existing?.options.status === status) continue;
        if (existing) this.markers.removeLayer(existing);
        const icon = L.divIcon({className:'atlas-pin '+status, iconSize:[width,height], iconAnchor:[width/2,height],
          html:'<svg viewBox="0 0 22 28" width="22" height="28" aria-hidden="true"><path fill="currentColor" stroke="white" stroke-width="2" stroke-linejoin="round" d="M11 27C9 24 1 16 1 11a10 10 0 1 1 20 0c0 5-8 13-10 16Z"/><circle cx="11" cy="11" r="4" fill="white"/></svg>'});
        const marker = L.marker(pos, {icon, status, code:p.code,
          title:p.name + (status === 'visited' ? ' · Đã đến' : ' · Muốn đến')})
          .addTo(this.markers).on('click', () => this.openProvinceModal(p));
        this.pinByCode.set(p.code,marker);
      }
      for (const [code,marker] of this.pinByCode) {
        if (keep.has(code)) continue;
        this.markers.removeLayer(marker);
        this.pinByCode.delete(code);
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
      const onRoads = this.map.hasLayer(this.roads);
      const color = {visited:'#77cb97', planning:'#ef7a24', unmarked:'#286956'}[status];
      return { fillColor:color, fillOpacity:onRoads ? (status === 'unmarked' ? .22 : .58) : .97,
        color:onRoads ? '#073a2e' : '#f8efd4', weight:1, opacity:.8 };
    }

    onFeatureHover(e, mapped) {
      const layer = e.target;
      layer.setStyle({ weight: 2.5, color: '#0F766E' });
      if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) layer.bringToFront();

      const itemEl = document.getElementById(`sidebar-item-${mapped.code}`);
      if (itemEl) {
        itemEl.classList.add('selected');
        const list = itemEl.parentElement;
        if (list.scrollHeight > list.clientHeight) list.scrollTop = itemEl.offsetTop - list.offsetTop - list.clientHeight / 2;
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
      this.updatePins();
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
      const { total, visitedCount, planningCount, unmarkedCount, percentage } = this.computeStats();

      const elVisited = document.getElementById('stat-visited');
      const elPlanning = document.getElementById('stat-planning');
      const elPercent = document.getElementById('stat-percentage');
      const elRemaining = document.getElementById('stat-remaining');

      document.getElementById('atlas-total').textContent = total;
      const progress = document.getElementById('atlas-progress');
      progress.max = total;
      progress.value = visitedCount;
      if (elVisited) elVisited.textContent = visitedCount;
      if (elPlanning) elPlanning.textContent = planningCount;
      if (elPercent) elPercent.textContent = `${percentage}%`;
      if (elRemaining) elRemaining.textContent = unmarkedCount;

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

      if (this.activeStatusFilter === 'visited') {
        const date = code => this.userMapData.details[code]?.visitedDate || '';
        items.sort((a,b) => date(b.code).localeCompare(date(a.code)));
      }
      listEl.innerHTML = items.map(p => {
        const status = this.getProvinceStatus(p.code);
        const statusLabel = status === 'visited' ? 'Đã đến' : (status === 'planning' ? 'Muốn đến' : 'Chưa đến');
        const formerSub = p.formerUnits.length > 1
          ? ` · Gồm ${escapeHtml(p.formerUnits.join(', '))}`
          : '';
        return `
          <button type="button" class="province-list-item" id="sidebar-item-${p.code}" onclick="window.MyTravelMap.focusAndOpen('${p.code}')">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span class="status-badge-dot ${status}"></span>
              <div style="min-width:0;">
                <strong style="font-size:14px;color:var(--color-text-primary);display:block;">${escapeHtml(p.name)}</strong>
                <span style="font-size:11px;color:var(--color-text-tertiary);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Mã ${escapeHtml(p.adminCode)} · ${escapeHtml(p.region)}${formerSub}</span>
              </div>
            </div>
            <span style="font-size:12px;font-weight:600;flex-shrink:0;color:${status === 'visited' ? '#10B981' : (status === 'planning' ? '#F59E0B' : 'var(--color-text-tertiary)')};">
              ${statusLabel}
              ${status === 'visited' && this.userMapData.details[p.code]?.visitedDate ? '<br>' + escapeHtml(this.userMapData.details[p.code].visitedDate) : ''}
            </span>
          </button>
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
      this.updatePins();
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
      this.updateModalStatusButtons(this.isSharedView ? currentStatus : this.pendingStatus);
      document.getElementById('modal-btn-visited').disabled = this.isSharedView;
      document.getElementById('modal-btn-planning').disabled = this.isSharedView;

      const btnSave = document.getElementById('modal-btn-save');
      const btnUnmark = document.getElementById('modal-btn-unmark');
      if (btnSave) btnSave.style.display = this.isSharedView ? 'none' : '';
      if (btnUnmark) btnUnmark.style.display = this.isSharedView ? 'none' : '';

      this.returnFocus = document.activeElement;
      modal.classList.add('active');
      modal.querySelector('button')?.focus();
    }

    updateModalStatusButtons(status) {
      const btnVis = document.getElementById('modal-btn-visited');
      const btnPlan = document.getElementById('modal-btn-planning');
      btnVis?.setAttribute('aria-pressed', String(status === 'visited'));
      btnPlan?.setAttribute('aria-pressed', String(status === 'planning'));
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
      this.updatePins();
      this.returnFocus?.focus();
    }

    setShareModalTab(tab) {
      this.shareTab = tab === 'community' ? 'community' : 'link';
      const linkBtn = document.getElementById('share-mode-link-btn');
      const commBtn = document.getElementById('share-mode-community-btn');
      const linkPanel = document.getElementById('share-panel-link');
      const commPanel = document.getElementById('share-panel-community');
      const isComm = this.shareTab === 'community';

      if (linkBtn) {
        linkBtn.setAttribute('aria-selected', isComm ? 'false' : 'true');
        linkBtn.className = `btn btn-sm ${isComm ? 'btn-ghost' : ''}`.trim();
        linkBtn.style.cssText = isComm
          ? 'border-radius:10px 10px 0 0;font-weight:600;color:var(--color-text-secondary);'
          : 'border-radius:10px 10px 0 0;font-weight:700;border-bottom:2px solid var(--color-primary);color:var(--color-primary);background:var(--color-primary-soft);';
      }
      if (commBtn) {
        commBtn.setAttribute('aria-selected', isComm ? 'true' : 'false');
        commBtn.className = `btn btn-sm ${isComm ? '' : 'btn-ghost'}`.trim();
        commBtn.style.cssText = isComm
          ? 'border-radius:10px 10px 0 0;font-weight:700;border-bottom:2px solid var(--color-primary);color:var(--color-primary);background:var(--color-primary-soft);'
          : 'border-radius:10px 10px 0 0;font-weight:600;color:var(--color-text-secondary);';
      }
      if (linkPanel) {
        linkPanel.hidden = isComm;
        linkPanel.style.display = isComm ? 'none' : 'block';
      }
      if (commPanel) {
        commPanel.hidden = !isComm;
        commPanel.style.display = isComm ? 'flex' : 'none';
      }
    }

    renderSharePostImagePreviews() {
      const container = document.getElementById('share-post-image-preview-container');
      const strip = document.getElementById('share-post-image-preview-strip');
      const badge = document.getElementById('share-post-image-badge');
      if (!container || !strip) return;

      if (!this.sharePostImages.length) {
        container.style.display = 'none';
        strip.innerHTML = '';
        if (badge) badge.textContent = '';
        return;
      }

      container.style.display = 'block';
      if (badge) badge.textContent = `${this.sharePostImages.length} ảnh đã chọn (ảnh đầu làm ảnh bìa)`;
      strip.replaceChildren();
      this.sharePostImages.forEach((src, idx) => {
        const tile = document.createElement('div');
        tile.className = 'review-image-item';
        const img = document.createElement('img');
        img.src = src;
        img.alt = `Ảnh ${idx + 1}`;
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'review-image-remove';
        rmBtn.style.opacity = '1';
        rmBtn.setAttribute('aria-label', 'Xóa ảnh');
        rmBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
        rmBtn.addEventListener('click', () => {
          this.sharePostImages.splice(idx, 1);
          this.renderSharePostImagePreviews();
        });
        tile.append(img, rmBtn);
        if (idx === 0) {
          const tag = document.createElement('span');
          tag.className = 'review-cover-tag';
          tag.textContent = 'Ảnh bìa';
          tile.append(tag);
        }
        strip.append(tile);
      });
    }

    showSharePostStatus(type, htmlContent) {
      const statusEl = document.getElementById('share-post-status');
      if (!statusEl) return;
      if (!type || !htmlContent) {
        statusEl.style.display = 'none';
        statusEl.innerHTML = '';
        return;
      }
      const styles = {
        error: {
          bg: 'rgba(239, 68, 68, 0.14)',
          border: '1px solid rgba(239, 68, 68, 0.48)',
          icon: '<i class="fa-solid fa-circle-exclamation" style="color:#ef4444;margin-right:6px;" aria-hidden="true"></i>'
        },
        pending: {
          bg: 'rgba(245, 158, 11, 0.14)',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          icon: '<i class="fa-regular fa-clock" style="color:#d97706;margin-right:6px;" aria-hidden="true"></i>'
        },
        success: {
          bg: 'rgba(16, 185, 129, 0.14)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          icon: '<i class="fa-solid fa-circle-check" style="color:#10b981;margin-right:6px;" aria-hidden="true"></i>'
        }
      };
      const cfg = styles[type] || styles.error;
      statusEl.setAttribute('role', type === 'error' ? 'alert' : 'status');
      statusEl.style.display = 'block';
      statusEl.style.background = cfg.bg;
      statusEl.style.border = cfg.border;
      statusEl.style.color = 'var(--color-text-primary)';
      statusEl.innerHTML = `${cfg.icon}${htmlContent}`;
      statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    setSharePostPublishedState(viewUrl = null) {
      const publishBtn = document.getElementById('btn-publish-map-post');
      const viewBtn = document.getElementById('btn-view-published-map-post');
      const hasPublished = Boolean(viewUrl);
      if (publishBtn) {
        publishBtn.hidden = hasPublished;
        publishBtn.style.display = hasPublished ? 'none' : 'inline-flex';
      }
      if (viewBtn) {
        viewBtn.hidden = !hasPublished;
        viewBtn.style.display = hasPublished ? 'inline-flex' : 'none';
        if (hasPublished) viewBtn.href = viewUrl;
      }
    }

    async openShareModal() {
      const modal = document.getElementById('share-modal-overlay');
      if (!modal) return;
      if (!API.auth.getCurrentUser()) {
        window.location.assign('/login.html?redirect=' + encodeURIComponent('/my-travel-map.html'));
        return;
      }
      this.setShareModalTab('link');
      const { visitedCount, planningCount } = this.computeStats();
      const summaryEl = document.getElementById('share-post-map-summary');
      if (summaryEl) {
        summaryEl.textContent = `${visitedCount} tỉnh đã đến • ${planningCount} tỉnh muốn đến`;
      }
      this.setSharePostPublishedState(null);
      this.showSharePostStatus(null, '');
      const linkStatusEl = document.getElementById('share-link-status');
      if (linkStatusEl) {
        linkStatusEl.style.display = 'none';
        linkStatusEl.textContent = '';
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
      this.setSharePostPublishedState(null);
      this.showSharePostStatus(null, '');
    }

    closeImportModal() {
      document.getElementById('import-modal-overlay')?.classList.remove('active');
    }

    async renderMapExportDataUrl() {
      const canvas = document.getElementById('export-canvas');
      if (!canvas) return null;
      const ctx = canvas.getContext('2d');
      const width = 1200;
      const height = 900;
      canvas.width = width;
      canvas.height = height;

      const bgColor = '#faf8f1';
      const cardBg = '#ffffff';
      const textColor = '#102c22';
      const subColor = '#465f56';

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
        ctx.fillStyle = status === 'visited' ? '#10B981' : (status === 'planning' ? '#F59E0B' : ('#e2e9df'));
        ctx.strokeStyle = '#b9cdbf';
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
      ctx.fillStyle = '#e2e9df'; ctx.fillRect(330, 810, 16, 16);
      ctx.fillStyle = textColor; ctx.fillText('Chưa đến', 355, 824);
      ctx.fillStyle = subColor; ctx.font = '12px "Be Vietnam Pro", sans-serif';
      ctx.fillText('© Travel Trip - Bản đồ du lịch Việt Nam 34 tỉnh, thành phố', width - 410, 824);

      return canvas.toDataURL('image/png');
    }

    async exportMapPNG() {
      window.toast?.info?.('Đang tạo ảnh bản đồ Việt Nam chất lượng cao...');
      try {
        const dataUrl = await this.renderMapExportDataUrl();
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `ban-do-viet-nam-travel-trip-${Date.now()}.png`;
        a.click();
        window.toast?.success?.('Đã tải ảnh bản đồ PNG thành công!');
      } catch (err) {
        console.error('Canvas export error:', err);
        window.toast?.error?.('Không thể tạo file ảnh bản đồ.');
      }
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
          else if (this.geoJsonLayer) this.fitVietnam();
          else this.map.setView([16.0, 107.5], 6);
        }
      });

      document.getElementById('btn-reset-map')?.addEventListener('click', () => {
        if (this.map && this.geoJsonLayer) {
          this.fitVietnam();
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
        if (ok && this.selectedProvince) {
          window.toast?.success?.(`Đã lưu trạng thái cho ${this.selectedProvince.name}`);
          this.closeModal();
        }
      });

      document.getElementById('modal-btn-unmark')?.addEventListener('click', async () => {
        if (!this.selectedProvince) return;
        const current = this.selectedProvince;
        if (!await window.appConfirm('Bỏ đánh dấu và xóa ghi chú của ' + current.name + '?', { title:'Bỏ đánh dấu', confirmText:'Bỏ đánh dấu', danger:true })) return;
        if (this.selectedProvince !== current) return;
        const ok = await this.persistProvinceChange(current.code, 'unmarked');
        if (ok && this.selectedProvince === current) {
          window.toast?.info?.(`Đã bỏ đánh dấu ${this.selectedProvince.name}`);
          this.closeModal();
        }
      });

      document.getElementById('btn-export-png')?.addEventListener('click', () => this.exportMapPNG());
      document.getElementById('btn-share-modal')?.addEventListener('click', () => this.openShareModal());
      document.getElementById('share-modal-overlay')?.addEventListener('click', (e) => {
        if (e.target?.id === 'share-modal-overlay') this.closeShareModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('share-modal-overlay')?.classList.contains('active')) {
          this.closeShareModal();
        }
      });
      document.getElementById('share-mode-link-btn')?.addEventListener('click', () => this.setShareModalTab('link'));
      document.getElementById('share-mode-community-btn')?.addEventListener('click', () => this.setShareModalTab('community'));

      const shareFileInput = document.getElementById('share-post-file-input');
      const btnShareTriggerUpload = document.getElementById('btn-share-trigger-upload');
      const btnShareAttachMapImg = document.getElementById('btn-share-attach-map-img');
      const btnShareRemoveAll = document.getElementById('btn-share-remove-all-images');

      btnShareTriggerUpload?.addEventListener('click', () => shareFileInput?.click());
      shareFileInput?.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        if (this.sharePostImages.length + files.length > 10) {
          this.showSharePostStatus('error', 'Tối đa 10 ảnh cho mỗi bài viết.');
          window.toast?.error?.('Tối đa 10 ảnh cho mỗi bài viết');
          shareFileInput.value = '';
          return;
        }
        this.showSharePostStatus(null, '');
        btnShareTriggerUpload.disabled = true;
        btnShareTriggerUpload.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang tải lên...';
        try {
          for (const file of files) {
            if (!file.type.startsWith('image/')) {
              this.showSharePostStatus('error', `Tệp “${escapeHtml(file.name)}” không phải hình ảnh hợp lệ (chỉ hỗ trợ JPG, PNG, WebP, GIF).`);
              window.toast?.error?.('Vui lòng chọn file hình ảnh hợp lệ (JPG, PNG, WebP...)');
              continue;
            }
            if (file.size > 5 * 1024 * 1024) {
              this.showSharePostStatus('error', `Ảnh “${escapeHtml(file.name)}” vượt quá dung lượng tối đa 5MB.`);
              window.toast?.error?.(`Ảnh "${file.name}" vượt quá 5MB`);
              continue;
            }
            const base64Data = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = ev => resolve(ev.target.result);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
            const res = await API.upload.image(base64Data, file.name);
            if (res?.url) this.sharePostImages.push(res.url);
          }
          this.renderSharePostImagePreviews();
          if (this.sharePostImages.length) {
            window.toast?.success?.('Đã tải ảnh lên thành công!');
          }
        } catch (err) {
          const msg = err?.message || 'Không thể tải ảnh lên máy chủ.';
          this.showSharePostStatus('error', escapeHtml(msg));
          window.toast?.error?.(msg);
        } finally {
          shareFileInput.value = '';
          btnShareTriggerUpload.disabled = false;
          btnShareTriggerUpload.innerHTML = '<i class="fa-regular fa-folder-open" aria-hidden="true"></i> Tải ảnh từ thiết bị';
        }
      });

      btnShareAttachMapImg?.addEventListener('click', async () => {
        if (this.sharePostImages.length >= 10) {
          this.showSharePostStatus('error', 'Tối đa 10 ảnh cho mỗi bài viết.');
          window.toast?.error?.('Tối đa 10 ảnh cho mỗi bài viết');
          return;
        }
        this.showSharePostStatus(null, '');
        btnShareAttachMapImg.disabled = true;
        btnShareAttachMapImg.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang chụp bản đồ...';
        try {
          const dataUrl = await this.renderMapExportDataUrl();
          if (dataUrl) {
            const res = await API.upload.image(dataUrl, `travel-map-${Date.now()}.png`);
            if (res?.url) {
              this.sharePostImages.push(res.url);
              this.renderSharePostImagePreviews();
              window.toast?.success?.('Đã đính kèm ảnh bản đồ vào bài viết!');
            }
          }
        } catch (err) {
          const msg = err?.message || 'Không thể đính kèm ảnh bản đồ.';
          this.showSharePostStatus('error', escapeHtml(msg));
          window.toast?.error?.(msg);
        } finally {
          btnShareAttachMapImg.disabled = false;
          btnShareAttachMapImg.innerHTML = '<i class="fa-regular fa-map" aria-hidden="true"></i> Đính kèm ảnh bản đồ';
        }
      });

      btnShareRemoveAll?.addEventListener('click', () => {
        this.sharePostImages = [];
        if (shareFileInput) shareFileInput.value = '';
        this.renderSharePostImagePreviews();
      });

      const sharePostForm = document.getElementById('share-panel-community');
      const titleFieldEl = document.getElementById('share-post-title');
      const contentFieldEl = document.getElementById('share-post-content');
      [titleFieldEl, contentFieldEl].forEach(el => {
        el?.addEventListener('input', () => {
          const st = document.getElementById('share-post-status');
          if (st && st.getAttribute('role') === 'alert') {
            this.showSharePostStatus(null, '');
          }
          const viewBtn = document.getElementById('btn-view-published-map-post');
          if (viewBtn && !viewBtn.hidden && (el.value || '').trim()) {
            this.setSharePostPublishedState(null);
            this.showSharePostStatus(null, '');
          }
        });
      });

      sharePostForm?.setAttribute('novalidate', 'novalidate');
      sharePostForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('share-post-title');
        const contentInput = document.getElementById('share-post-content');
        const attachLinkChk = document.getElementById('share-post-attach-link');
        const includeNotesChk = document.getElementById('share-include-notes');
        const publishBtn = document.getElementById('btn-publish-map-post');

        const title = (titleInput?.value || '').trim();
        const content = (contentInput?.value || '').trim();
        if (!title) {
          const msg = 'Vui lòng nhập tiêu đề bài viết.';
          this.showSharePostStatus('error', msg);
          window.toast?.error?.(msg);
          titleInput?.focus();
          return;
        }
        if (!content) {
          const msg = 'Vui lòng nhập nội dung chi tiết bài viết.';
          this.showSharePostStatus('error', msg);
          window.toast?.error?.(msg);
          contentInput?.focus();
          return;
        }

        this.showSharePostStatus(null, '');
        if (publishBtn) {
          publishBtn.disabled = true;
          publishBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang đăng...';
        }
        try {
          const tags = ['travel_map_share'];
          if (attachLinkChk?.checked) {
            const shareRes = await API.travelMap.createShare(Boolean(includeNotesChk?.checked));
            const shareToken = shareRes?.data?.shareToken;
            if (shareToken) {
              tags.push(`map_share:${shareToken}`);
              const linkInput = document.getElementById('share-link-input');
              if (linkInput) linkInput.value = `${window.location.origin}/my-travel-map.html?share=${shareToken}`;
            }
          }

          const createdRes = await API.community.create({
            source: 'travel_map',
            postType: 'blog',
            title,
            content,
            destinations: [],
            coverImage: this.sharePostImages[0] || null,
            images: [...this.sharePostImages],
            description: content.slice(0, 180) + (content.length > 180 ? '...' : ''),
            tags
          });

          const isPending = Boolean(createdRes?.requiresApproval || createdRes?.moderationStatus === 'pending' || createdRes?.data?.status === 'pending');
          const postId = createdRes?.data?.id;
          const viewUrl = (!isPending && postId) ? `/community.html?post=${postId}` : '/community.html';
          this.setSharePostPublishedState(viewUrl);
          if (isPending) {
            this.showSharePostStatus(
              'pending',
              'Bài viết chia sẻ bản đồ đã được gửi và đang <strong>chờ quản trị viên phê duyệt</strong>. Bấm <strong>Xem bài viết</strong> để chuyển tới Cộng đồng.'
            );
          } else {
            this.showSharePostStatus(
              'success',
              'Đã đăng bài viết lên Cộng đồng thành công! Bấm <strong>Xem bài viết</strong> bên dưới để mở bài viết của bạn.'
            );
          }
          window.toast?.[isPending ? 'info' : 'success']?.(isPending ? 'Bài viết đã gửi, chờ quản trị viên phê duyệt.' : 'Đã đăng bài viết lên Cộng đồng!');
          if (titleInput) titleInput.value = '';
          if (contentInput) contentInput.value = '';
          this.sharePostImages = [];
          this.renderSharePostImagePreviews();
        } catch (err) {
          const rawMsg = err?.message || 'Không thể đăng bài viết lên Cộng đồng.';
          const isStaleBackend = /chủ đề/i.test(rawMsg);
          const detailHtml = isStaleBackend
            ? `<strong>Không thể đăng bài:</strong> ${escapeHtml(rawMsg)}<br><small style="color:var(--color-text-secondary);">Gợi ý: Tiến trình Node máy chủ đang chạy phiên bản cũ trước khi cập nhật route. Hãy dừng và chạy lại <code>npm start</code> để áp dụng bản vá mới.</small>`
            : `<strong>Không thể đăng bài:</strong> ${escapeHtml(rawMsg)}`;
          this.showSharePostStatus('error', detailHtml);
          API.showExistingPost(err, document.getElementById('share-post-status'));
          window.toast?.error?.(rawMsg);
        } finally {
          if (publishBtn) {
            publishBtn.disabled = false;
            publishBtn.innerHTML = '<i class="fa-regular fa-paper-plane" aria-hidden="true"></i> Đăng lên Cộng đồng';
          }
        }
      });

      const showShareLinkErr = (msg) => {
        const el = document.getElementById('share-link-status');
        if (!el) return;
        el.style.display = 'block';
        el.style.background = 'rgba(239, 68, 68, 0.14)';
        el.style.border = '1px solid rgba(239, 68, 68, 0.48)';
        el.style.color = 'var(--color-text-primary)';
        el.innerHTML = `<i class="fa-solid fa-circle-exclamation" style="color:#ef4444;margin-right:6px;" aria-hidden="true"></i>${escapeHtml(msg)}`;
      };

      document.getElementById('btn-copy-share-link')?.addEventListener('click', () => {
        const input = document.getElementById('share-link-input');
        if (input?.value) {
          navigator.clipboard.writeText(input.value);
          window.toast?.success?.('Đã sao chép link chia sẻ vào bộ nhớ tạm!');
        }
      });

      document.getElementById('btn-create-share-link')?.addEventListener('click', async () => {
        const chk = document.getElementById('share-include-notes');
        const st = document.getElementById('share-link-status');
        if (st) st.style.display = 'none';
        try {
          const res = await API.travelMap.createShare(chk ? chk.checked : false);
          const input = document.getElementById('share-link-input');
          if (input && res.data) input.value = `${window.location.origin}/my-travel-map.html?share=${res.data.shareToken}`;
          window.toast?.success?.('Đã tạo liên kết chia sẻ mới!');
        } catch (err) {
          const msg = err?.message || 'Lỗi khi tạo liên kết chia sẻ.';
          showShareLinkErr(msg);
          window.toast?.error?.(msg);
        }
      });

      document.getElementById('btn-revoke-share-link')?.addEventListener('click', async () => {
        const st = document.getElementById('share-link-status');
        if (st) st.style.display = 'none';
        try {
          await API.travelMap.revokeShare();
          const input = document.getElementById('share-link-input');
          if (input) input.value = '';
          window.toast?.success?.('Đã thu hồi quyền chia sẻ công khai');
        } catch (err) {
          const msg = err?.message || 'Lỗi khi thu hồi liên kết chia sẻ.';
          showShareLinkErr(msg);
          window.toast?.error?.(msg);
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.MyTravelMap = new MyTravelMapApp();
  });
})();
