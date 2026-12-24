// Public, reviewed data shared by the planner and the catalogue API.
// Coordinates © OpenStreetMap contributors (ODbL), https://www.openstreetmap.org/copyright
// Only data from this release is authoritative. Trip JSON carries preferences, never proof.
(function () {
  'use strict';

  const reviewed = { status:'verified', checkedAt:'2026-12-24', version:1 };
  const catalogue = {
    entries: [
      {
        ...reviewed, id:'lan-chau-west', legacyName:'Đảo Lan Châu', placeId:'poi:16:att:4', pin:[18.8178,105.7244],
        type:'approach', name:'Nút đường phía tây Lan Châu', point:[18.8200463,105.7210878],
        modes:['car','foot','bike'], directions:['in','out'],
        source:'https://www.openstreetmap.org/node/9829695336',
        reference:'https://dulichcualo.nghean.gov.vn/chi-tiet-diem-tham-quan?ID=56',
        gap:'Chưa xác minh lối đi bộ giữa nút đường và ghim Lan Châu. Hãy kiểm tra lại vị trí ghim.'
      },
      {
        ...reviewed, id:'song-ngu-binh-minh', legacyName:'Đảo Ngư', placeId:'poi:16:att:5', pin:[18.8031,105.7717],
        type:'approach', name:'Đường Bình Minh cạnh khu cáp treo Cửa Hội', point:[18.7723425,105.750487],
        modes:['car'], directions:['in','out'],
        source:'https://www.openstreetmap.org/node/8110011918',
        reference:'https://vinwonders.com/vi/wonderpedia/news/vin-cua-hoi-co-gi-choi-nghe-an/',
        gap:'Cáp treo nối ga Bình Minh với ga Đảo Song Ngư. Chưa xác minh lối vào ga, thời gian đi cáp và đường trên đảo.'
      },
      {
        ...reviewed, id:'ru-cha-junction', placeId:'poi:19:att:12', pin:[16.5658,107.6194],
        type:'approach', name:'Lối vào Rú Chá · nút giao đường bộ', point:[16.5563471,107.6102013],
        modes:['car','bike','foot','motorbike'], directions:['in','out'],
        source:'https://www.openstreetmap.org/node/7786219653',
        gap:'Chưa xác minh lối đi bộ từ nút giao đến ghim Rú Chá.'
      }
    ],
    crossings: []
  };

  const text = s => typeof s === 'string' && !!s.trim();
  const url = s => text(s) && /^https:\/\/[^\s/]+\//.test(s);
  const evidence = r => r?.status === 'verified' && url(r.source) && Number.isInteger(r.version) && r.version > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.checkedAt) && Number.isFinite(Date.parse(r.checkedAt)) &&
    new Date(r.checkedAt).toISOString().slice(0,10) === r.checkedAt;
  const point = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) &&
    Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 && Boolean(p[0] || p[1]);
  const same = (a,b) => a[0] === b[0] && a[1] === b[1];
  const modes = ['car','motorbike','bike','foot'];
  const subset = (values,allowed) => Array.isArray(values) && values.length && values.every(v=>allowed.includes(v));

  function compile({entries,crossings = []}) {
    const byId = new Map(), byPlace = new Map(), errors = [];
    const reject = id => errors.push(String(id || '?'));
    const duplicates = new Set();
    for (const e of entries) {
      if (!evidence(e) || !text(e.id) || !text(e.name) || !text(e.placeId) || !point(e.pin) || !point(e.point) ||
          !['gate','parking','dropoff','station','pier','approach'].includes(e.type) ||
          !subset(e.modes,modes) || !subset(e.directions,['in','out']) ||
          (e.type === 'pier' && !text(e.line)) || (e.type === 'approach' && !text(e.gap)) ||
          (e.reference && !url(e.reference))) {
        reject(e?.id);
        continue;
      }
      if (byId.has(e.id)) { duplicates.add(e.id); reject(e.id); }
      byId.set(e.id,e);
    }
    for (const id of duplicates) byId.delete(id);
    for (const entry of byId.values()) {
      if (entry.island) continue;
      if (!byPlace.has(entry.placeId)) byPlace.set(entry.placeId,[]);
      byPlace.get(entry.placeId).push({...entry,services:{}});
    }
    for (const c of crossings) {
      const a = byId.get(c?.from), b = byId.get(c?.to);
      const direction = a?.island ? 'out' : 'in';
      if (!evidence(c) || ![a,b].every(e => e?.type === 'pier' && e.line === c.line &&
          e.placeId === c.placeId && e.directions.includes(direction)) ||
          !same(a.pin,b.pin) || !!a.island === !!b.island || !Array.isArray(c.vehicles) ||
          c.vehicles.some(v=>!modes.includes(v)) || !(a.island ? a : b).modes.includes('foot')) {
        reject(c?.line);
        continue;
      }
      const mainland = byPlace.get(c.placeId).find(e=>e.id === (a.island ? b.id : a.id));
      if (mainland.services[direction]) { reject(c.line); continue; }
      let geometry = c.geometry;
      if (geometry && (!evidence(geometry) || !text(geometry.license) ||
          ![geometry.distance,geometry.duration].every(n=>Number.isFinite(n) && n > 0) ||
          !Array.isArray(geometry.path) || geometry.path.length < 3 || !geometry.path.every(point) ||
          !same(geometry.path[0],a.point) || !same(geometry.path.at(-1),b.point) ||
          !geometry.path.some(p=>!same(p,a.point) && !same(p,b.point)) || same(a.point,b.point))) {
        reject(c.line);
        geometry = null;
      }
      mainland.services[direction] = {...c,geometry,terminal:a.island ? a : b};
    }
    function lookup(place) {
      const id = place.placeId || place.place_id || place.id;
      const pin = [Number(place.lat ?? place.latitude),Number(place.lng ?? place.longitude)];
      if (!point(pin) || [place.coord_status,place.coordStatus,place.locationStatus].some(s=>
          s && !['verified','google_verified'].includes(s))) return [];
      return (byPlace.get(id) || []).filter(e=>same(e.pin,pin));
    }
    function suggest(place) {
      if (place.placeId || place.place_id) return null;
      const name = String(place.place || place.title || '').trim().toLocaleLowerCase('vi');
      const matches = entries.filter(e=>e.legacyName && e.legacyName.toLocaleLowerCase('vi') === name &&
        lookup({...place,placeId:e.placeId}).some(option=>option.id === e.id));
      if (matches.length !== 1) return null;
      const {placeId,legacyName} = matches[0];
      return {placeId,legacyName};
    }
    return {lookup,suggest,errors};
  }

  const api = {...compile(catalogue),compile,catalogue};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TravelAccess = api;
})();
