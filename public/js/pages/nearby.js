// Nearby province guides. The cards must work without the map library or boundary file.
(() => {
  'use strict';

  function valid(d) {
    return d && Number.isInteger(Number(d.id)) && Number(d.id) > 0 && d.name &&
      Number(d.lat) > 0 && Number(d.lat) <= 90 && Number(d.lng) > 0 && Number(d.lng) <= 180;
  }

  function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
  }

  function thumbnail(d) {
    const src = window.ImageHandler.getDestinationImage(d);
    // Request a small rendition of the same Commons file, including legacy thumbnail URLs.
    const match = src.match(/^https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?([a-f0-9]\/[a-f0-9]{2}\/([^/?#]+\.(?:jpe?g|png)))(?:\/|\?|#|$)/i);
    if (match) return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + match[1] + '/330px-' + match[2];
    return src.replace(/^\/images\/places\/([a-z]+-cover)\.jpg$/, '/images/2027/cards/$1.webp');
  }

  function card({ d, distance }, index) {
    const link = document.createElement('a');
    link.href = '/destination-detail.html?id=' + encodeURIComponent(d.id);
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => {
      image.onerror = null;
      image.src = window.ImageHandler.PLACEHOLDER_SVG;
    };
    image.src = thumbnail(d);
    const badge = document.createElement('span');
    badge.className = 'nearby-number';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = index + 1;
    const name = document.createElement('strong');
    name.textContent = d.name;
    const km = document.createElement('span');
    km.className = 'nearby-km';
    km.textContent = '≈ ' + Math.round(distance).toLocaleString('vi-VN') + ' km';
    link.append(image, badge, name, km);
    return link;
  }

  function loadLeaflet() {
    if (window.L?.map) return Promise.resolve(window.L);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timer = setTimeout(() => { script.remove(); reject(new Error('Leaflet timeout')); }, 15000);
      script.onload = () => { clearTimeout(timer); resolve(window.L); };
      script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error('Leaflet unavailable')); };
      script.src = '/vendor/leaflet.js';
      document.head.append(script);
    });
  }

  // Keep labels inside the viewport and clear of other pins. The numbers also
  // identify the matching cards when there isn't enough room for all names.
  function positionLabels(map, pins) {
    const { x: width, y: height } = map.getSize();
    const centers = pins.map(({ marker }) => map.latLngToContainerPoint(marker.getLatLng()));
    const gap = Math.min(...centers.flatMap((p,i) => centers.slice(i+1).map(other => p.distanceTo(other))));
    const size = Math.max(20, Math.min(32, Math.floor(gap) - 3));
    map.getContainer().style.setProperty('--nearby-pin-size', size + 'px');
    const radius = size / 2;
    const occupied = centers.map(({x, y}) => [x - radius, y - radius, x + radius, y + radius]);
    occupied.push([0, 0, 50, 88]);
    const offset = radius + 3;
    const sizes = pins.map(({label}) => [label.offsetWidth, label.offsetHeight]);
    pins.forEach(({label}, i) => {
      const {x, y} = centers[i];
      const [w,h] = sizes[i];
      label.style.visibility = 'hidden';
      if (x < 0 || x > width || y < 0 || y > height) return;
      const centered = Math.max(5 - x, Math.min(-w/2, width - x - w - 5));
      for (const [dx,dy] of [
        [centered,-h-offset], [offset,-h/2], [-w-offset,-h/2], [centered,offset],
        [-w+radius,-h-offset], [-radius,-h-offset], [-w+radius,offset], [-radius,offset],
        [centered,-h-offset-10], [centered,offset+10],
        [Math.max(5-x,-w-radius/2),-h-offset], [Math.min(radius/2,width-x-w-5),-h-offset],
        [Math.max(5-x,-w-radius/2),offset], [Math.min(radius/2,width-x-w-5),offset]
      ]) {
        const l = x + dx, t = y + dy, r = l + w, b = t + h;
        if (l < 4 || t < 4 || r > width - 4 || b > height - 4) continue;
        if (occupied.some(box => l < box[2] && r > box[0] && t < box[3] && b > box[1])) continue;
        occupied.push([l-3,t-3,r+3,b+3]);
        label.style.left = (16 + dx) + 'px';
        label.style.top = (16 + dy) + 'px';
        label.style.visibility = 'visible';
        break;
      }
    });
  }

  function drawMap(L, geo, host, origin, nearby, cards) {
    const points = [origin, ...nearby.map(item => item.d)];
    const bounds = L.latLngBounds(points.map(d => [Number(d.lat), Number(d.lng)]));
    const map = L.map(host, {
      scrollWheelZoom:false, attributionControl:false, zoomSnap:0.1, maxZoom:12,
      zoomAnimation:!window.matchMedia('(prefers-reduced-motion: reduce)').matches
    });
    try {
      const fit = () => {
        map.setMinZoom(0);
        map.fitBounds(bounds, {paddingTopLeft:[63,49], paddingBottomRight:[32,46], maxZoom:9, animate:false});
        map.setMinZoom(map.getZoom() - 0.5);
      };
      // Leaflet's SVG renderer needs a view before it can clip polygons.
      fit();
      L.geoJSON(geo, { interactive:false, style: feature => {
        const id = Number(feature.properties.destination_id);
        const current = id === Number(origin.id);
        return {
          color:'#fffdf6', weight:1.5, fillOpacity:1,
          fillColor:current ? '#f8b56c' : nearby.some(n => Number(n.d.id) === id) ? '#91c8ad' : '#dbe9db'
        };
      }}).addTo(map);

      const pins = points.map((d,i) => {
        const label = document.createElement('span');
        label.className = 'nearby-label';
        label.textContent = d.name;
        const dot = document.createElement('span');
        dot.className = i ? 'nearby-number' : 'nearby-number nearby-current';
        dot.textContent = i || '●';
        const body = document.createElement('span');
        body.append(dot, label);
        const icon = L.divIcon({className:'nearby-pin', html:body, iconSize:[32,32]});
        const marker = L.marker([d.lat,d.lng], {icon, title:d.name, keyboard:!!i, interactive:!!i}).addTo(map);
        const node = marker.getElement();
        node.setAttribute('aria-label', d.name);
        if (i) {
          marker.on('click', () => cards[i-1].click());
          node.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            cards[i-1].click();
          });
        }
        return {marker, label};
      });
      const layout = () => positionLabels(map, pins);
      map.on('moveend', layout);
      layout();
      const resize = new ResizeObserver(() => {
        if (!host.clientWidth || !host.clientHeight) return;
        map.invalidateSize({pan:false});
        fit();
        layout();
      });
      resize.observe(host);
      window.addEventListener('pagehide', event => {
        if (!event.persisted) { resize.disconnect(); map.remove(); }
      });
    } catch (error) {
      map.remove();
      throw error;
    }
  }

  window.setupNearby = function setupNearby(origin) {
    const panel = document.getElementById('nearby-panel');
    if (!valid(origin) || !panel) return;
    const host = document.getElementById('nearby-map');
    const links = document.getElementById('nearby-links');
    const status = document.getElementById('nearby-status');
    const retry = document.getElementById('nearby-retry');
    const hint = document.getElementById('nearby-hint');
    let nearby;
    async function show() {
      retry.hidden = true;
      host.hidden = false;
      status.textContent = 'Đang tải bản đồ…';
      try {
        if (!nearby) {
          const {data} = await API.request('/destinations?view=nearby', {signal:AbortSignal.timeout(15000)});
          const candidates = data.filter(d => valid(d) && Number(d.id) !== Number(origin.id))
            .map(d => ({d, distance:distanceKm(origin,d)}))
            .sort((a,b) => a.distance - b.distance || a.d.id - b.d.id).slice(0,4);
          if (!candidates.length) throw new Error('No nearby destinations');
          links.replaceChildren(...candidates.map(card));
          hint.textContent = 'Khoảng cách đường chim bay từ ' + origin.name + ' đến các tỉnh, thành gần nhất.';
          nearby = candidates;
        }
        const [L,geo] = await Promise.all([
          loadLeaflet(),
          fetch('/vietnam-provinces.geojson', {signal:AbortSignal.timeout(15000)}).then(response => {
            if (!response.ok) throw new Error('Boundary data unavailable');
            return response.json();
          })
        ]);
        if (!geo.features?.some(f => f.geometry?.coordinates?.length &&
            Number(f.properties?.destination_id) === Number(origin.id))) {
          throw new Error('Missing province boundary');
        }
        drawMap(L,geo,host,origin,nearby,links.children);
        status.textContent = '';
      } catch {
        host.hidden = true;
        status.textContent = nearby ? 'Chưa tải được bản đồ. Bạn vẫn có thể chọn điểm đến bên dưới.'
          : 'Chưa tải được danh sách tỉnh, thành lân cận.';
        retry.hidden = false;
      }
    }
    retry.addEventListener('click', show);
    panel.hidden = false;
    if (!window.IntersectionObserver) return show();
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      show();
    }, {rootMargin:'300px'});
    observer.observe(panel);
  };
})();
