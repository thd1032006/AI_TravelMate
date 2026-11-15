/**
 * AI TravelMate - My Travel Map
 * Interactive Vietnam map with province tracking
 */

(function() {
  'use strict';

  const STORAGE_KEY = 'travelmate_my_map';
  let mapData = {
    visited: [],
    planning: []
  };
  let currentProvince = null;

  // Load saved data
  function loadMapData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        mapData = JSON.parse(saved);
      } catch (e) {
        console.error('Error loading map data:', e);
      }
    }
  }

  // Save data
  function saveMapData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapData));
    updateStats();
    updateLists();
    updateMapColors();
  }

  // Update statistics
  function updateStats() {
    const visitedCount = mapData.visited.length;
    const planningCount = mapData.planning.length;
    const totalProvinces = 63;
    const percentage = Math.round((visitedCount / totalProvinces) * 100);
    const remaining = totalProvinces - visitedCount;

    document.getElementById('stat-visited').textContent = visitedCount;
    document.getElementById('stat-planning').textContent = planningCount;
    document.getElementById('stat-percentage').textContent = `${percentage}%`;
    document.getElementById('stat-remaining').textContent = remaining;
  }

  // Update sidebar lists
  function updateLists() {
    updateList('visited', mapData.visited, '🚩');
    updateList('planning', mapData.planning, '📍');
  }

  function updateList(type, provinces, icon) {
    const listEl = document.getElementById(`${type}-list`);
    const countEl = document.getElementById(`${type}-count`);
    
    countEl.textContent = provinces.length;

    if (provinces.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <p>Chưa có tỉnh nào</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = provinces.map(provinceName => `
      <div class="province-item">
        <div class="province-name-badge">
          <div class="status-dot ${type}"></div>
          <span>${provinceName}</span>
        </div>
        <div class="action-buttons">
          <button class="icon-btn" onclick="window.MyTravelMap.viewProvince('${provinceName}')" title="Xem chi tiết">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
          <button class="icon-btn" onclick="window.MyTravelMap.removeProvince('${provinceName}', '${type}')" title="Xóa">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  // Generate simplified Vietnam map SVG
  function generateVietnamMapSVG() {
    // Simplified SVG map with 63 provinces as rectangles in grid layout
    // This is a placeholder - in production, use real SVG map coordinates
    const provinces = window.VIETNAM_DATA || [];
    
    // Group provinces by region for visual layout
    const regions = {
      north: provinces.filter(p => p.region === 'Miền Bắc'),
      central: provinces.filter(p => p.region === 'Miền Trung'),
      south: provinces.filter(p => p.region === 'Miền Nam')
    };

    let svg = `
      <svg viewBox="0 0 800 1200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="shadow">
            <feDropShadow dx="0" dy="2" stdDeviation="4" flood-opacity="0.1"/>
          </filter>
        </defs>
    `;

    let y = 50;
    const regionConfig = [
      { name: 'Miền Bắc', data: regions.north, color: '#60a5fa' },
      { name: 'Miền Trung', data: regions.central, color: '#34d399' },
      { name: 'Miền Nam', data: regions.south, color: '#fbbf24' }
    ];

    regionConfig.forEach(region => {
      // Region label
      svg += `<text x="400" y="${y}" text-anchor="middle" font-size="20" font-weight="700" fill="#64748b">${region.name}</text>`;
      y += 40;

      // Province boxes
      const columns = 6;
      let x = 50;
      let col = 0;

      region.data.forEach(province => {
        const status = getProvinceStatus(province.name);
        const fillColor = status === 'visited' ? '#10b981' : 
                         status === 'planning' ? '#f97316' : '#e2e8f0';

        svg += `
          <rect 
            class="province-path ${status}" 
            data-province="${province.name}"
            x="${x}" 
            y="${y}" 
            width="110" 
            height="70" 
            rx="8"
            fill="${fillColor}"
            stroke="#ffffff"
            stroke-width="2"
            filter="url(#shadow)"
            style="cursor: pointer;"
          />
          <text 
            x="${x + 55}" 
            y="${y + 40}" 
            text-anchor="middle" 
            font-size="12" 
            font-weight="600" 
            fill="#1e293b"
            pointer-events="none"
          >${province.name}</text>
        `;

        col++;
        if (col >= columns) {
          col = 0;
          x = 50;
          y += 90;
        } else {
          x += 125;
        }
      });

      // Move to next region
      if (col > 0) {
        y += 90;
      }
      y += 30;
    });

    svg += '</svg>';
    return svg;
  }

  // Get province status
  function getProvinceStatus(provinceName) {
    if (mapData.visited.includes(provinceName)) return 'visited';
    if (mapData.planning.includes(provinceName)) return 'planning';
    return '';
  }

  // Update map colors
  function updateMapColors() {
    const provinces = document.querySelectorAll('.province-path');
    provinces.forEach(path => {
      const provinceName = path.getAttribute('data-province');
      const status = getProvinceStatus(provinceName);
      
      path.className = `province-path ${status}`;
      
      // Update fill color
      const fillColor = status === 'visited' ? '#10b981' : 
                       status === 'planning' ? '#f97316' : '#e2e8f0';
      path.setAttribute('fill', fillColor);
    });
  }

  // Show modal
  function showModal(provinceName) {
    currentProvince = provinceName;
    const modal = document.getElementById('province-modal');
    const overlay = document.getElementById('modal-overlay');
    const nameEl = document.getElementById('modal-province-name');

    nameEl.textContent = provinceName;
    modal.classList.add('active');
    overlay.classList.add('active');
  }

  // Hide modal
  function hideModal() {
    const modal = document.getElementById('province-modal');
    const overlay = document.getElementById('modal-overlay');
    
    modal.classList.remove('active');
    overlay.classList.remove('active');
    currentProvince = null;
  }

  // Mark province
  function markProvince(status) {
    if (!currentProvince) return;

    // Remove from both lists first
    mapData.visited = mapData.visited.filter(p => p !== currentProvince);
    mapData.planning = mapData.planning.filter(p => p !== currentProvince);

    // Add to selected status
    if (status === 'visited') {
      mapData.visited.push(currentProvince);
    } else if (status === 'planning') {
      mapData.planning.push(currentProvince);
    }

    saveMapData();
    hideModal();
  }

  // Clear province mark
  function clearProvinceMark() {
    if (!currentProvince) return;

    mapData.visited = mapData.visited.filter(p => p !== currentProvince);
    mapData.planning = mapData.planning.filter(p => p !== currentProvince);

    saveMapData();
    hideModal();
  }

  // Remove province from list
  function removeProvince(provinceName, type) {
    if (type === 'visited') {
      mapData.visited = mapData.visited.filter(p => p !== provinceName);
    } else if (type === 'planning') {
      mapData.planning = mapData.planning.filter(p => p !== provinceName);
    }
    saveMapData();
  }

  // View province detail
  function viewProvince(provinceName) {
    // Find province ID from vietnam-data.js
    const provinces = window.VIETNAM_DATA || [];
    const province = provinces.find(p => p.name === provinceName);
    
    if (province && province.id) {
      window.location.href = `/destination-detail.html?id=${province.id}`;
    } else {
      window.location.href = `/destination-detail.html?name=${encodeURIComponent(provinceName)}`;
    }
  }

  // Clear all marks
  function clearAllMarks() {
    if (confirm('Bạn có chắc muốn xóa tất cả đánh dấu?')) {
      mapData.visited = [];
      mapData.planning = [];
      saveMapData();
    }
  }

  // Export data
  function exportData() {
    const dataStr = JSON.stringify(mapData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `my-travel-map-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Initialize
  function init() {
    loadMapData();

    // Render map
    const mapContainer = document.getElementById('vietnam-map');
    if (mapContainer) {
      mapContainer.innerHTML = generateVietnamMapSVG();

      // Add click handlers to provinces
      const provinces = document.querySelectorAll('.province-path');
      provinces.forEach(path => {
        path.addEventListener('click', () => {
          const provinceName = path.getAttribute('data-province');
          showModal(provinceName);
        });
      });
    }

    // Modal buttons
    document.getElementById('btn-mark-visited')?.addEventListener('click', () => markProvince('visited'));
    document.getElementById('btn-mark-planning')?.addEventListener('click', () => markProvince('planning'));
    document.getElementById('btn-mark-clear')?.addEventListener('click', clearProvinceMark);
    document.getElementById('modal-close')?.addEventListener('click', hideModal);
    document.getElementById('modal-overlay')?.addEventListener('click', hideModal);

    // Quick actions
    document.getElementById('btn-clear-all')?.addEventListener('click', clearAllMarks);
    document.getElementById('btn-export')?.addEventListener('click', exportData);

    // Initial update
    updateStats();
    updateLists();
    updateMapColors();
  }

  // Export to window
  window.MyTravelMap = {
    removeProvince,
    viewProvince
  };

  // Start when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
