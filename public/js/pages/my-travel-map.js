/**
 * Travel Trip - My Travel Map
 * Geographic Vector Map (Vietnam 63 provinces + World), Real Leaflet Layer,
 * User SQLite DB Sync, Guest Local Storage + Import Prompt,
 * Live Synchronized Search (with/without diacritics), Province Detail & Notes,
 * Public Read-only Link Sharing (with token revocation),
 * Real HTML5 Canvas PNG Export with Branding Watermark & JSON Backup.
 */

(function () {
  'use strict';

  const GUEST_STORAGE_KEY = 'traveltrip_guest_map';
  const GUEST_WORLD_STORAGE_KEY = 'traveltrip_guest_world_map';

  // ── Helper: Bỏ dấu tiếng Việt ──
  function removeDiacritics(str) {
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

  // ── Hệ thống 63 Tỉnh Thành Việt Nam chuẩn hóa ──
  const VIETNAM_PROVINCES = [
    { code: 'VN-44', name: 'An Giang', region: 'Miền Nam', destId: 34, aliases: ['an giang'] },
    { code: 'VN-43', name: 'Bà Rịa - Vũng Tàu', region: 'Miền Nam', destId: 35, aliases: ['ba ria', 'vung tau'] },
    { code: 'VN-54', name: 'Bắc Giang', region: 'Miền Bắc', destId: 36, aliases: ['bac giang'] },
    { code: 'VN-53', name: 'Bắc Kạn', region: 'Miền Bắc', destId: 37, aliases: ['bac kan'] },
    { code: 'VN-55', name: 'Bạc Liêu', region: 'Miền Nam', destId: 38, aliases: ['bac lieu'] },
    { code: 'VN-56', name: 'Bắc Ninh', region: 'Miền Bắc', destId: 6, aliases: ['bac ninh', 'kinh bac'] },
    { code: 'VN-50', name: 'Bến Tre', region: 'Miền Nam', destId: 39, aliases: ['ben tre'] },
    { code: 'VN-31', name: 'Bình Định', region: 'Miền Trung', destId: 40, aliases: ['binh dinh', 'quy nhon'] },
    { code: 'VN-57', name: 'Bình Dương', region: 'Miền Nam', destId: 41, aliases: ['binh duong'] },
    { code: 'VN-58', name: 'Bình Phước', region: 'Miền Nam', destId: 42, aliases: ['binh phuoc'] },
    { code: 'VN-40', name: 'Bình Thuận', region: 'Miền Trung', destId: 43, aliases: ['binh thuan', 'phan thiet', 'mui ne'] },
    { code: 'VN-59', name: 'Cà Mau', region: 'Miền Nam', destId: 44, aliases: ['ca mau'] },
    { code: 'VN-CT', name: 'Cần Thơ', region: 'Miền Nam', destId: 22, aliases: ['can tho', 'can tho city'] },
    { code: 'VN-04', name: 'Cao Bằng', region: 'Miền Bắc', destId: 45, aliases: ['cao bang'] },
    { code: 'VN-DN', name: 'Đà Nẵng', region: 'Miền Trung', destId: 11, aliases: ['da nang', 'da nang city'] },
    { code: 'VN-33', name: 'Đắk Lắk', region: 'Miền Trung', destId: 46, aliases: ['dak lak', 'dac lac', 'buon ma thuot'] },
    { code: 'VN-72', name: 'Đắk Nông', region: 'Miền Trung', destId: 47, aliases: ['dak nong', 'dac nong'] },
    { code: 'VN-71', name: 'Điện Biên', region: 'Miền Bắc', destId: 48, aliases: ['dien bien'] },
    { code: 'VN-39', name: 'Đồng Nai', region: 'Miền Nam', destId: 49, aliases: ['dong nai'] },
    { code: 'VN-45', name: 'Đồng Tháp', region: 'Miền Nam', destId: 50, aliases: ['dong thap'] },
    { code: 'VN-30', name: 'Gia Lai', region: 'Miền Trung', destId: 51, aliases: ['gia lai', 'pleiku'] },
    { code: 'VN-03', name: 'Hà Giang', region: 'Miền Bắc', destId: 25, aliases: ['ha giang', 'dong van', 'lung cu'] },
    { code: 'VN-63', name: 'Hà Nam', region: 'Miền Bắc', destId: 52, aliases: ['ha nam'] },
    { code: 'VN-HN', name: 'Hà Nội', region: 'Miền Bắc', destId: 5, aliases: ['ha noi', 'ha noi city'] },
    { code: 'VN-23', name: 'Hà Tĩnh', region: 'Miền Trung', destId: 53, aliases: ['ha tinh'] },
    { code: 'VN-61', name: 'Hải Dương', region: 'Miền Bắc', destId: 54, aliases: ['hai duong'] },
    { code: 'VN-HP', name: 'Hải Phòng', region: 'Miền Bắc', destId: 55, aliases: ['hai phong', 'hai phong city', 'cat ba'] },
    { code: 'VN-73', name: 'Hậu Giang', region: 'Miền Nam', destId: 56, aliases: ['hau giang'] },
    { code: 'VN-14', name: 'Hòa Bình', region: 'Miền Bắc', destId: 57, aliases: ['hoa binh', 'mai chau'] },
    { code: 'VN-66', name: 'Hưng Yên', region: 'Miền Bắc', destId: 58, aliases: ['hung yen'] },
    { code: 'VN-34', name: 'Khánh Hòa', region: 'Miền Trung', destId: 9, aliases: ['khanh hoa', 'nha trang'] },
    { code: 'VN-47', name: 'Kiên Giang', region: 'Miền Nam', destId: 3, aliases: ['kien giang', 'phu quoc'] },
    { code: 'VN-28', name: 'Kon Tum', region: 'Miền Trung', destId: 59, aliases: ['kon tum', 'mang den'] },
    { code: 'VN-01', name: 'Lai Châu', region: 'Miền Bắc', destId: 60, aliases: ['lai chau'] },
    { code: 'VN-35', name: 'Lâm Đồng', region: 'Miền Trung', destId: 1, aliases: ['lam dong', 'da lat'] },
    { code: 'VN-09', name: 'Lạng Sơn', region: 'Miền Bắc', destId: 61, aliases: ['lang son'] },
    { code: 'VN-02', name: 'Lào Cai', region: 'Miền Bắc', destId: 7, aliases: ['lao cai', 'sapa', 'sa pa'] },
    { code: 'VN-41', name: 'Long An', region: 'Miền Nam', destId: 62, aliases: ['long an'] },
    { code: 'VN-67', name: 'Nam Định', region: 'Miền Bắc', destId: 63, aliases: ['nam dinh'] },
    { code: 'VN-22', name: 'Nghệ An', region: 'Miền Trung', destId: 64, aliases: ['nghe an', 'vinh'] },
    { code: 'VN-18', name: 'Ninh Bình', region: 'Miền Bắc', destId: 18, aliases: ['ninh binh', 'trang an'] },
    { code: 'VN-36', name: 'Ninh Thuận', region: 'Miền Trung', destId: 65, aliases: ['ninh thuan', 'phan rang'] },
    { code: 'VN-68', name: 'Phú Thọ', region: 'Miền Bắc', destId: 66, aliases: ['phu tho', 'den hung'] },
    { code: 'VN-32', name: 'Phú Yên', region: 'Miền Trung', destId: 67, aliases: ['phu yen', 'tuy hoa'] },
    { code: 'VN-24', name: 'Quảng Bình', region: 'Miền Trung', destId: 17, aliases: ['quang binh', 'phong nha'] },
    { code: 'VN-27', name: 'Quảng Nam', region: 'Miền Trung', destId: 2, aliases: ['quang nam', 'hoi an'] },
    { code: 'VN-29', name: 'Quảng Ngãi', region: 'Miền Trung', destId: 68, aliases: ['quang ngai', 'ly son'] },
    { code: 'VN-13', name: 'Quảng Ninh', region: 'Miền Bắc', destId: 4, aliases: ['quang ninh', 'ha long'] },
    { code: 'VN-25', name: 'Quảng Trị', region: 'Miền Trung', destId: 69, aliases: ['quang tri'] },
    { code: 'VN-52', name: 'Sóc Trăng', region: 'Miền Nam', destId: 70, aliases: ['soc trang'] },
    { code: 'VN-05', name: 'Sơn La', region: 'Miền Bắc', destId: 71, aliases: ['son la', 'moc chau'] },
    { code: 'VN-37', name: 'Tây Ninh', region: 'Miền Nam', destId: 72, aliases: ['tay ninh', 'ba den'] },
    { code: 'VN-20', name: 'Thái Bình', region: 'Miền Bắc', destId: 73, aliases: ['thai binh'] },
    { code: 'VN-69', name: 'Thái Nguyên', region: 'Miền Bắc', destId: 74, aliases: ['thai nguyen'] },
    { code: 'VN-21', name: 'Thanh Hóa', region: 'Miền Trung', destId: 75, aliases: ['thanh hoa', 'sam son'] },
    { code: 'VN-26', name: 'Thừa Thiên Huế', region: 'Miền Trung', destId: 10, aliases: ['thua thien hue', 'thua thien - hue', 'hue'] },
    { code: 'VN-46', name: 'Tiền Giang', region: 'Miền Nam', destId: 76, aliases: ['tien giang', 'my tho'] },
    { code: 'VN-SG', name: 'TP. Hồ Chí Minh', region: 'Miền Nam', destId: 8, aliases: ['ho chi minh', 'ho chi minh city', 'sai gon', 'tp. hcm'] },
    { code: 'VN-51', name: 'Trà Vinh', region: 'Miền Nam', destId: 77, aliases: ['tra vinh'] },
    { code: 'VN-07', name: 'Tuyên Quang', region: 'Miền Bắc', destId: 78, aliases: ['tuyen quang'] },
    { code: 'VN-49', name: 'Vĩnh Long', region: 'Miền Nam', destId: 79, aliases: ['vinh long'] },
    { code: 'VN-70', name: 'Vĩnh Phúc', region: 'Miền Bắc', destId: 80, aliases: ['vinh phuc', 'tam dao'] },
    { code: 'VN-06', name: 'Yên Bái', region: 'Miền Bắc', destId: 81, aliases: ['yen bai', 'mu cang chai'] }
  ];

  class MyTravelMapApp {
    constructor() {
      this.currentScope = 'vietnam'; // 'vietnam' | 'world'
      this.activeStatusFilter = 'all'; // 'all' | 'visited' | 'planning' | 'unmarked'
      this.activeRegionFilter = 'all'; // 'all' | 'north' | 'central' | 'south'
      this.searchQuery = '';
      
      this.isSharedView = false;
      this.shareToken = null;
      this.shareData = null;

      this.userMapData = {
        visited: [],
        planning: [],
        details: {}
      };

      this.userWorldData = {
        visited: [],
        planning: [],
        details: {}
      };

      this.selectedProvince = null;
      this.map = null;
      this.geoJsonLayer = null;
      this.geoJsonFeatures = [];
      this.provinceLayers = {}; // code -> Leaflet Layer

      this.init();
    }

    async init() {
      // Check query param for share token
      const urlParams = new URLSearchParams(window.location.search);
      this.shareToken = urlParams.get('share');
      if (this.shareToken) {
        this.isSharedView = true;
      }

      this.initLeafletMap();
      this.bindDOMEvents();

      await this.loadMapData();
      await this.loadGeoJsonData();

      this.renderSidebarList();
      this.updateStatsUI();

      // Check if user is logged in and has guest items to prompt import
      this.checkGuestImportOpportunity();
    }

    // ── 1. Khởi tạo Leaflet Map ──
    initLeafletMap() {
      const container = document.getElementById('travel-map-container');
      if (!container) return;

      // Vietnam initial center and bounds
      this.map = L.map('travel-map-container', {
        center: [16.0, 107.5],
        zoom: 6,
        minZoom: 4,
        maxZoom: 14,
        zoomControl: true,
        attributionControl: false
      });

      // Add clean OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18
      }).addTo(this.map);

      // Re-render layer on dark mode toggle
      window.addEventListener('themechange', () => {
        this.updateMapStyles();
      });
    }

    // ── 2. Tải GeoJSON hình học địa lý ──
    async loadGeoJsonData() {
      try {
        const file = this.currentScope === 'vietnam' 
          ? '/vietnam-provinces.geojson' 
          : '/world-countries.geojson';

        const res = await fetch(file);
        const geojsonData = await res.json();

        if (this.geoJsonLayer) {
          this.map.removeLayer(this.geoJsonLayer);
        }
        this.provinceLayers = {};

        this.geoJsonLayer = L.geoJSON(geojsonData, {
          style: (feature) => this.getFeatureStyle(feature),
          onEachFeature: (feature, layer) => {
            const mapped = this.matchFeature(feature);
            if (mapped) {
              this.provinceLayers[mapped.code] = layer;

              // Tooltip on hover
              const status = this.getProvinceStatus(mapped.code);
              const statusText = status === 'visited' ? '🚩 Đã đến' : (status === 'planning' ? '📍 Muốn đến' : '⚪ Chưa đánh dấu');
              layer.bindTooltip(`<strong>${mapped.name}</strong><br><span style="font-size:11px;">${statusText}</span>`, {
                className: 'map-province-tooltip',
                direction: 'top',
                sticky: true
              });

              // Events
              layer.on({
                mouseover: (e) => this.onFeatureHover(e, mapped),
                mouseout: (e) => this.onFeatureLeave(e, mapped),
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
                  this.openProvinceModal(mapped);
                }
              });
            }
          }
        }).addTo(this.map);

        // Fit bounds
        if (this.currentScope === 'vietnam') {
          this.map.fitBounds(this.geoJsonLayer.getBounds(), { padding: [20, 20] });
        } else {
          this.map.setView([20, 0], 2);
        }
      } catch (err) {
        console.error('Error loading GeoJSON:', err);
        if (window.toast) window.toast.error('Không thể tải dữ liệu bản đồ địa lý');
      }
    }

    matchFeature(feature) {
      if (this.currentScope === 'vietnam') {
        const name = feature.properties.Name || feature.properties.name || '';
        const cleanName = removeDiacritics(name);

        return VIETNAM_PROVINCES.find(p => {
          if (p.name.toLowerCase() === name.toLowerCase()) return true;
          const cleanP = removeDiacritics(p.name);
          if (cleanName === cleanP) return true;
          return p.aliases.some(alias => cleanName.includes(alias) || alias.includes(cleanName));
        });
      } else {
        // World country matching
        const countryName = feature.properties.ADMIN || feature.properties.name || feature.properties.name_en || 'Quốc gia';
        const code = feature.id || feature.properties.ISO_A2 || countryName;
        return {
          code,
          name: countryName,
          region: feature.properties.CONTINENT || 'Thế giới',
          destId: null
        };
      }
    }

    getProvinceStatus(code) {
      const data = this.currentScope === 'vietnam' ? this.userMapData : this.userWorldData;
      if (data.visited.includes(code)) return 'visited';
      if (data.planning.includes(code)) return 'planning';
      return 'unmarked';
    }

    getFeatureStyle(feature) {
      const mapped = this.matchFeature(feature);
      const status = mapped ? this.getProvinceStatus(mapped.code) : 'unmarked';
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      if (status === 'visited') {
        return {
          fillColor: '#10B981',
          fillOpacity: 0.8,
          color: '#059669',
          weight: 1.5
        };
      } else if (status === 'planning') {
        return {
          fillColor: '#F59E0B',
          fillOpacity: 0.8,
          color: '#D97706',
          weight: 1.5
        };
      } else {
        return {
          fillColor: isDark ? '#1E293B' : '#E2E8F0',
          fillOpacity: 0.65,
          color: isDark ? '#334155' : '#CBD5E1',
          weight: 1
        };
      }
    }

    onFeatureHover(e, mapped) {
      const layer = e.target;
      layer.setStyle({
        weight: 2.5,
        color: '#0F766E'
      });
      if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
        layer.bringToFront();
      }

      // Highlight corresponding sidebar item
      const itemEl = document.getElementById(`sidebar-item-${mapped.code}`);
      if (itemEl) {
        itemEl.classList.add('selected');
        itemEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    onFeatureLeave(e, mapped) {
      if (this.geoJsonLayer) {
        this.geoJsonLayer.resetStyle(e.target);
      }
      const itemEl = document.getElementById(`sidebar-item-${mapped.code}`);
      if (itemEl) {
        itemEl.classList.remove('selected');
      }
    }

    updateMapStyles() {
      if (!this.geoJsonLayer) return;
      this.geoJsonLayer.eachLayer(layer => {
        if (layer.feature) {
          layer.setStyle(this.getFeatureStyle(layer.feature));
        }
      });
    }

    // ── 3. Tải & Lưu Dữ Liệu (Database / LocalStorage / Shared) ──
    async loadMapData() {
      // 1. Nếu đang mở link chia sẻ
      if (this.isSharedView && this.shareToken) {
        try {
          const shared = await API.travelMap.getShared(this.shareToken);
          this.userMapData = {
            visited: shared.visited || [],
            planning: shared.planning || [],
            details: shared.details || {}
          };

          const banner = document.getElementById('shared-banner');
          const ownerEl = document.getElementById('shared-owner-name');
          if (banner) banner.style.display = 'flex';
          if (ownerEl) ownerEl.textContent = shared.ownerName || 'Bạn bè';
          return;
        } catch (err) {
          console.error('Shared map load failed:', err);
          if (window.toast) window.toast.error('Link chia sẻ không hợp lệ hoặc đã bị thu hồi');
        }
      }

      // 2. Nếu đăng nhập: Tải từ SQLite Database
      const currentUser = API.auth.getCurrentUser();
      if (currentUser) {
        try {
          const mapRes = await API.travelMap.get();
          this.userMapData = {
            visited: mapRes.visited || [],
            planning: mapRes.planning || [],
            details: mapRes.details || {}
          };

          // Load World map data as well
          try {
            const worldRes = await API.travelMap.getWorld();
            this.userWorldData = {
              visited: worldRes.visited || [],
              planning: worldRes.planning || [],
              details: worldRes.details || {}
            };
          } catch {}

          const guestAlert = document.getElementById('guest-alert');
          if (guestAlert) guestAlert.style.display = 'none';
          return;
        } catch (err) {
          console.warn('API travelMap load failed, using local fallback:', err);
        }
      }

      // 3. Nếu là Khách: Tải từ LocalStorage riêng
      const guestAlert = document.getElementById('guest-alert');
      if (guestAlert && !this.isSharedView) guestAlert.style.display = 'flex';

      try {
        const local = localStorage.getItem(GUEST_STORAGE_KEY);
        if (local) {
          this.userMapData = JSON.parse(local);
        }
        const localWorld = localStorage.getItem(GUEST_WORLD_STORAGE_KEY);
        if (localWorld) {
          this.userWorldData = JSON.parse(localWorld);
        }
      } catch (e) {
        console.error('Error loading guest map storage:', e);
      }
    }

    async persistProvinceChange(code, newStatus, visitedDate = null, notes = null) {
      if (this.isSharedView) {
        if (window.toast) window.toast.warning('Bản đồ chia sẻ ở chế độ chỉ đọc');
        return;
      }

      const currentUser = API.auth.getCurrentUser();

      // Cập nhật local state
      const data = this.currentScope === 'vietnam' ? this.userMapData : this.userWorldData;
      data.visited = data.visited.filter(c => c !== code);
      data.planning = data.planning.filter(c => c !== code);

      if (newStatus === 'visited') {
        data.visited.push(code);
      } else if (newStatus === 'planning') {
        data.planning.push(code);
      }

      if (newStatus === 'unmarked') {
        delete data.details[code];
      } else {
        data.details[code] = {
          status: newStatus,
          visitedDate: visitedDate || null,
          notes: notes || null
        };
      }

      // Lưu qua API nếu đã đăng nhập
      if (currentUser) {
        try {
          if (newStatus === 'unmarked') {
            if (this.currentScope === 'vietnam') await API.travelMap.removeProvince(code);
            else await API.travelMap.removeCountry(code);
          } else {
            if (this.currentScope === 'vietnam') await API.travelMap.saveProvince(code, newStatus, visitedDate, notes);
            else await API.travelMap.saveCountry(code, newStatus, visitedDate, notes);
          }
        } catch (err) {
          console.error('Error persisting to backend:', err);
        }
      } else {
        // Lưu vào LocalStorage của khách
        try {
          const key = this.currentScope === 'vietnam' ? GUEST_STORAGE_KEY : GUEST_WORLD_STORAGE_KEY;
          localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
          console.warn('LocalStorage save failed:', e);
        }
      }

      // Cập nhật giao diện bản đồ, thống kê và danh sách
      this.updateMapStyles();
      this.updateStatsUI();
      this.renderSidebarList();
    }

    // ── 4. Thống kê & Sidebar UI ──
    updateStatsUI() {
      const data = this.currentScope === 'vietnam' ? this.userMapData : this.userWorldData;
      const total = this.currentScope === 'vietnam' ? 63 : 195;
      const visitedCount = data.visited.length;
      const planningCount = data.planning.length;
      const percentage = Math.round((visitedCount / total) * 100);
      const remaining = Math.max(0, total - visitedCount);

      const elVisited = document.getElementById('stat-visited');
      const elPlanning = document.getElementById('stat-planning');
      const elPercent = document.getElementById('stat-percentage');
      const elRemaining = document.getElementById('stat-remaining');

      if (elVisited) elVisited.textContent = visitedCount;
      if (elPlanning) elPlanning.textContent = planningCount;
      if (elPercent) elPercent.textContent = `${percentage}%`;
      if (elRemaining) elRemaining.textContent = remaining;

      // Pills count
      const pillAll = document.getElementById('count-pill-all');
      const pillVis = document.getElementById('count-pill-visited');
      const pillPlan = document.getElementById('count-pill-planning');
      const pillUnmark = document.getElementById('count-pill-unmarked');

      if (pillAll) pillAll.textContent = total;
      if (pillVis) pillVis.textContent = visitedCount;
      if (pillPlan) pillPlan.textContent = planningCount;
      if (pillUnmark) pillUnmark.textContent = remaining;

      const totalCount = document.getElementById('sidebar-total-count');
      if (totalCount) totalCount.textContent = total;
    }

    renderSidebarList() {
      const listEl = document.getElementById('province-scroll-list');
      if (!listEl) return;

      const cleanQuery = removeDiacritics(this.searchQuery);
      let items = this.currentScope === 'vietnam' ? VIETNAM_PROVINCES : [];

      // Filter by Region (Vietnam only)
      if (this.currentScope === 'vietnam' && this.activeRegionFilter !== 'all') {
        const regionMap = {
          north: 'Miền Bắc',
          central: 'Miền Trung',
          south: 'Miền Nam'
        };
        const targetRegion = regionMap[this.activeRegionFilter];
        if (targetRegion) {
          items = items.filter(p => p.region === targetRegion);
        }
      }

      // Filter by Status
      if (this.activeStatusFilter !== 'all') {
        items = items.filter(p => this.getProvinceStatus(p.code) === this.activeStatusFilter);
      }

      // Search Filter
      if (cleanQuery) {
        items = items.filter(p => {
          const cleanName = removeDiacritics(p.name);
          return cleanName.includes(cleanQuery) || p.aliases.some(a => a.includes(cleanQuery));
        });
      }

      if (items.length === 0) {
        listEl.innerHTML = `
          <div style="padding:28px 16px;text-align:center;color:var(--color-text-secondary);font-size:13px;">
            Không tìm thấy tỉnh thành phù hợp với bộ lọc hiện tại.
          </div>
        `;
        return;
      }

      listEl.innerHTML = items.map(p => {
        const status = this.getProvinceStatus(p.code);
        const statusLabel = status === 'visited' ? 'Đã đến' : (status === 'planning' ? 'Muốn đến' : 'Chưa đến');
        return `
          <div class="province-list-item" id="sidebar-item-${p.code}" onclick="window.MyTravelMap.focusAndOpen('${p.code}')">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="status-badge-dot ${status}"></span>
              <div>
                <strong style="font-size:14px;color:var(--color-text-primary);display:block;">${p.name}</strong>
                <span style="font-size:11px;color:var(--color-text-tertiary);">${p.region}</span>
              </div>
            </div>
            <span style="font-size:12px;font-weight:600;color:${status === 'visited' ? '#10B981' : (status === 'planning' ? '#F59E0B' : 'var(--color-text-tertiary)')};">
              ${statusLabel}
            </span>
          </div>
        `;
      }).join('');
    }

    focusAndOpen(code) {
      const province = VIETNAM_PROVINCES.find(p => p.code === code);
      if (!province) return;

      const layer = this.provinceLayers[code];
      if (layer && this.map) {
        this.map.fitBounds(layer.getBounds(), { padding: [40, 40], maxZoom: 8 });
      }

      this.openProvinceModal(province);
    }

    // ── 5. Modal Đánh Dấu Tỉnh Thành ──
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

      const data = this.currentScope === 'vietnam' ? this.userMapData : this.userWorldData;
      const detail = data.details[province.code] || {};

      if (nameEl) nameEl.textContent = province.name;
      if (regionEl) regionEl.textContent = `${province.region || 'Việt Nam'} • Mã: ${province.code}`;
      if (dateInput) dateInput.value = detail.visitedDate || '';
      if (notesInput) notesInput.value = detail.notes || '';

      // Destination details link
      if (linkDetail) {
        if (province.destId) {
          linkDetail.href = `/destination-detail.html?id=${province.destId}`;
          linkDetail.style.display = 'inline-block';
        } else {
          linkDetail.style.display = 'none';
        }
      }

      // Planner link
      if (linkPlan) {
        linkPlan.href = `/planner.html?destination=${encodeURIComponent(province.name)}`;
      }

      // Status buttons highlight
      const currentStatus = this.getProvinceStatus(province.code);
      this.updateModalStatusButtons(currentStatus);

      modal.classList.add('active');
    }

    updateModalStatusButtons(status) {
      const btnVis = document.getElementById('modal-btn-visited');
      const btnPlan = document.getElementById('modal-btn-planning');

      if (btnVis) {
        if (status === 'visited') {
          btnVis.style.background = '#10B981';
          btnVis.style.color = '#fff';
        } else {
          btnVis.style.background = 'transparent';
          btnVis.style.color = '#10B981';
        }
      }

      if (btnPlan) {
        if (status === 'planning') {
          btnPlan.style.background = '#F59E0B';
          btnPlan.style.color = '#fff';
        } else {
          btnPlan.style.background = 'transparent';
          btnPlan.style.color = '#F59E0B';
        }
      }
    }

    closeModal() {
      const modal = document.getElementById('province-modal-overlay');
      if (modal) modal.classList.remove('active');
      this.selectedProvince = null;
    }

    // ── 6. Chia Sẻ Bản Đồ (Token & Read-only) ──
    async openShareModal() {
      const modal = document.getElementById('share-modal-overlay');
      if (!modal) return;

      const currentUser = API.auth.getCurrentUser();
      if (!currentUser) {
        if (window.toast) window.toast.warning('Vui lòng đăng nhập tài khoản để tạo link chia sẻ công khai!');
        else alert('Vui lòng đăng nhập tài khoản để tạo link chia sẻ công khai!');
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
      const modal = document.getElementById('share-modal-overlay');
      if (modal) modal.classList.remove('active');
    }

    // ── 7. Đồng Bộ Dữ Liệu Khách Sau Khi Đăng Nhập ──
    checkGuestImportOpportunity() {
      const currentUser = API.auth.getCurrentUser();
      if (!currentUser) return;

      const guestDataRaw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (!guestDataRaw) return;

      try {
        const guestData = JSON.parse(guestDataRaw);
        const count = (guestData.visited || []).length + (guestData.planning || []).length;
        if (count > 0) {
          const importModal = document.getElementById('import-modal-overlay');
          const countEl = document.getElementById('import-items-count');
          if (countEl) countEl.textContent = count;
          if (importModal) importModal.classList.add('active');
        }
      } catch {}
    }

    closeImportModal() {
      const importModal = document.getElementById('import-modal-overlay');
      if (importModal) importModal.classList.remove('active');
    }

    async confirmImport() {
      const guestDataRaw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (!guestDataRaw) return;

      try {
        const guestData = JSON.parse(guestDataRaw);
        const items = [];
        (guestData.visited || []).forEach(code => {
          const det = (guestData.details || {})[code] || {};
          items.push({ province_code: code, status: 'visited', visited_date: det.visitedDate, notes: det.notes });
        });
        (guestData.planning || []).forEach(code => {
          const det = (guestData.details || {})[code] || {};
          items.push({ province_code: code, status: 'planning', visited_date: det.visitedDate, notes: det.notes });
        });

        if (items.length > 0) {
          await API.travelMap.importLocal(items);
          localStorage.removeItem(GUEST_STORAGE_KEY);
          if (window.toast) window.toast.success(`Đã đồng bộ thành công ${items.length} tỉnh thành vào tài khoản!`);
          await this.loadMapData();
          this.updateMapStyles();
          this.updateStatsUI();
          this.renderSidebarList();
        }
      } catch (err) {
        console.error('Import error:', err);
        if (window.toast) window.toast.error('Lỗi khi đồng bộ dữ liệu vào tài khoản');
      } finally {
        this.closeImportModal();
      }
    }

    // ── 8. Xuất Ảnh PNG Chất Lượng Cao (Offline Canvas Rendering) ──
    async exportMapPNG() {
      if (window.toast) window.toast.info('Đang tạo ảnh bản đồ chất lượng cao...');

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

      // 1. Draw Background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // 2. Header Box
      ctx.fillStyle = cardBg;
      ctx.roundRect ? ctx.roundRect(40, 40, width - 80, 110, 16) : ctx.fillRect(40, 40, width - 80, 110);
      ctx.fill();

      // Brand Watermark
      ctx.font = 'bold 24px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#0F766E';
      ctx.fillText('Travel Trip • Bản Đồ Du Lịch Việt Nam', 70, 85);

      const currentUser = API.auth.getCurrentUser();
      const owner = this.shareData ? this.shareData.ownerName : (currentUser ? currentUser.name : 'Người Dùng Khách');
      const today = new Date().toLocaleDateString('vi-VN');

      ctx.font = '14px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(`Hành trình của: ${owner} • Ngày xuất ảnh: ${today}`, 70, 115);

      // 3. Stats Summary in Header
      const visitedCount = this.userMapData.visited.length;
      const percentage = Math.round((visitedCount / 63) * 100);

      ctx.font = 'bold 20px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#10B981';
      ctx.fillText(`${visitedCount}/63 Tỉnh (${percentage}%)`, width - 280, 85);

      ctx.font = '13px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(`Dự định: ${this.userMapData.planning.length} tỉnh thành`, width - 280, 115);

      // 4. Map Container Card
      ctx.fillStyle = cardBg;
      ctx.roundRect ? ctx.roundRect(40, 170, width - 80, 680, 20) : ctx.fillRect(40, 170, width - 80, 680);
      ctx.fill();

      // 5. Render GeoJSON Vector Geometry onto Canvas
      try {
        const res = await fetch('/vietnam-provinces.geojson');
        const geojson = await res.json();

        // Project lat/lng to canvas coordinates
        // Vietnam bounding box roughly: lon: 102 to 110, lat: 8.5 to 23.5
        const minLng = 101.5;
        const maxLng = 111.5;
        const minLat = 8.0;
        const maxLat = 24.0;

        const mapAreaW = width - 160;
        const mapAreaH = 620;
        const offsetX = 80;
        const offsetY = 200;

        function project(coord) {
          const x = offsetX + ((coord[0] - minLng) / (maxLng - minLng)) * mapAreaW;
          const y = offsetY + ((maxLat - coord[1]) / (maxLat - minLat)) * mapAreaH;
          return [x, y];
        }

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

        // 6. Draw Legend at bottom
        ctx.fillStyle = '#10B981';
        ctx.fillRect(80, 810, 16, 16);
        ctx.fillStyle = textColor;
        ctx.font = '13px "Be Vietnam Pro", sans-serif';
        ctx.fillText('Đã đến', 105, 824);

        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(200, 810, 16, 16);
        ctx.fillStyle = textColor;
        ctx.fillText('Muốn đến', 225, 824);

        ctx.fillStyle = isDark ? '#1E293B' : '#CBD5E1';
        ctx.fillRect(330, 810, 16, 16);
        ctx.fillStyle = textColor;
        ctx.fillText('Chưa đánh dấu', 355, 824);

        ctx.fillStyle = subColor;
        ctx.font = '12px "Be Vietnam Pro", sans-serif';
        ctx.fillText('© Travel Trip - Nền tảng du lịch Việt Nam (www.traveltrip.vn)', width - 420, 824);

        // Download PNG
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `ban-do-du-lich-travel-trip-${Date.now()}.png`;
        a.click();

        if (window.toast) window.toast.success('Đã tải ảnh bản đồ PNG thành công!');
      } catch (err) {
        console.error('Canvas export error:', err);
        if (window.toast) window.toast.error('Không thể tạo file ảnh bản đồ');
      }
    }

    // ── 9. Sao Lưu Dữ Liệu JSON ──
    exportJSON() {
      const data = {
        title: 'Bản đồ du lịch Travel Trip',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        vietnam: this.userMapData,
        world: this.userWorldData
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `travel-trip-map-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);

      if (window.toast) window.toast.success('Đã sao lưu dữ liệu bản đồ thành công!');
    }

    // ── 10. Gắn Sự Kiện DOM ──
    bindDOMEvents() {
      // Search input
      const searchInput = document.getElementById('sidebar-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          this.searchQuery = e.target.value.trim();
          this.renderSidebarList();
        });
      }

      // Filter tabs in sidebar
      const pills = document.querySelectorAll('.sidebar-tab-pill');
      pills.forEach(pill => {
        pill.addEventListener('click', () => {
          pills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          this.activeStatusFilter = pill.dataset.filter;
          this.renderSidebarList();
        });
      });

      // Region select in toolbar
      const selectRegion = document.getElementById('select-region');
      if (selectRegion) {
        selectRegion.addEventListener('change', (e) => {
          this.activeRegionFilter = e.target.value;
          this.renderSidebarList();

          // Pan map to region bounds if selected
          if (this.currentScope === 'vietnam' && this.map) {
            if (this.activeRegionFilter === 'north') this.map.setView([21.2, 105.8], 7);
            else if (this.activeRegionFilter === 'central') this.map.setView([16.0, 107.5], 7);
            else if (this.activeRegionFilter === 'south') this.map.setView([10.5, 106.5], 7);
            else this.map.setView([16.0, 107.5], 6);
          }
        });
      }

      // Scope Tabs: Vietnam vs World
      const tabVn = document.getElementById('tab-scope-vietnam');
      const tabWorld = document.getElementById('tab-scope-world');

      if (tabVn && tabWorld) {
        tabVn.addEventListener('click', () => {
          if (this.currentScope === 'vietnam') return;
          this.currentScope = 'vietnam';
          tabVn.classList.add('active');
          tabWorld.classList.remove('active');
          document.getElementById('select-region').style.display = 'inline-block';
          this.loadGeoJsonData();
          this.updateStatsUI();
          this.renderSidebarList();
        });

        tabWorld.addEventListener('click', () => {
          if (this.currentScope === 'world') return;
          this.currentScope = 'world';
          tabWorld.classList.add('active');
          tabVn.classList.remove('active');
          document.getElementById('select-region').style.display = 'none';
          this.loadGeoJsonData();
          this.updateStatsUI();
          this.renderSidebarList();
        });
      }

      // Reset View Button
      const btnReset = document.getElementById('btn-reset-map');
      if (btnReset) {
        btnReset.addEventListener('click', () => {
          if (this.map && this.geoJsonLayer) {
            this.map.fitBounds(this.geoJsonLayer.getBounds(), { padding: [20, 20] });
          }
        });
      }

      // Province Modal Form actions
      let pendingStatus = 'visited';
      const btnVis = document.getElementById('modal-btn-visited');
      const btnPlan = document.getElementById('modal-btn-planning');

      if (btnVis) {
        btnVis.addEventListener('click', () => {
          pendingStatus = 'visited';
          this.updateModalStatusButtons('visited');
        });
      }

      if (btnPlan) {
        btnPlan.addEventListener('click', () => {
          pendingStatus = 'planning';
          this.updateModalStatusButtons('planning');
        });
      }

      const btnSave = document.getElementById('modal-btn-save');
      if (btnSave) {
        btnSave.addEventListener('click', async () => {
          if (!this.selectedProvince) return;
          const dateVal = document.getElementById('modal-visit-date').value;
          const noteVal = document.getElementById('modal-notes').value.trim();

          await this.persistProvinceChange(this.selectedProvince.code, pendingStatus, dateVal, noteVal);
          if (window.toast) window.toast.success(`Đã lưu trạng thái cho ${this.selectedProvince.name}`);
          this.closeModal();
        });
      }

      const btnUnmark = document.getElementById('modal-btn-unmark');
      if (btnUnmark) {
        btnUnmark.addEventListener('click', async () => {
          if (!this.selectedProvince) return;
          await this.persistProvinceChange(this.selectedProvince.code, 'unmarked');
          if (window.toast) window.toast.info(`Đã bỏ đánh dấu ${this.selectedProvince.name}`);
          this.closeModal();
        });
      }

      // Export Buttons
      const btnExportPng = document.getElementById('btn-export-png');
      if (btnExportPng) btnExportPng.addEventListener('click', () => this.exportMapPNG());

      const btnExportJson = document.getElementById('btn-export-json');
      if (btnExportJson) btnExportJson.addEventListener('click', () => this.exportJSON());

      // Share Modal
      const btnShare = document.getElementById('btn-share-modal');
      if (btnShare) btnShare.addEventListener('click', () => this.openShareModal());

      const btnCopy = document.getElementById('btn-copy-share-link');
      if (btnCopy) {
        btnCopy.addEventListener('click', () => {
          const input = document.getElementById('share-link-input');
          if (input && input.value) {
            navigator.clipboard.writeText(input.value);
            if (window.toast) window.toast.success('Đã sao chép link chia sẻ vào bộ nhớ tạm!');
          }
        });
      }

      const btnCreateShare = document.getElementById('btn-create-share-link');
      if (btnCreateShare) {
        btnCreateShare.addEventListener('click', async () => {
          const chk = document.getElementById('share-include-notes');
          try {
            const res = await API.travelMap.createShare(chk ? chk.checked : false);
            const input = document.getElementById('share-link-input');
            if (input && res.data) {
              input.value = `${window.location.origin}/my-travel-map.html?share=${res.data.shareToken}`;
            }
            if (window.toast) window.toast.success('Đã tạo liên kết chia sẻ mới!');
          } catch (err) {
            if (window.toast) window.toast.error('Lỗi khi tạo liên kết chia sẻ');
          }
        });
      }

      const btnRevoke = document.getElementById('btn-revoke-share-link');
      if (btnRevoke) {
        btnRevoke.addEventListener('click', async () => {
          try {
            await API.travelMap.revokeShare();
            const input = document.getElementById('share-link-input');
            if (input) input.value = '';
            if (window.toast) window.toast.success('Đã thu hồi quyền chia sẻ công khai');
          } catch (err) {
            if (window.toast) window.toast.error('Lỗi khi thu hồi liên kết chia sẻ');
          }
        });
      }

      // Guest import buttons
      const btnImportConfirm = document.getElementById('btn-confirm-import');
      if (btnImportConfirm) btnImportConfirm.addEventListener('click', () => this.confirmImport());

      const btnImportSkip = document.getElementById('btn-skip-import');
      if (btnImportSkip) btnImportSkip.addEventListener('click', () => this.closeImportModal());
    }
  }

  // Export to window
  document.addEventListener('DOMContentLoaded', () => {
    window.MyTravelMap = new MyTravelMapApp();
  });
})();
