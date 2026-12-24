'use strict';

// Offline, read-only reconciliation. No DB migration or import side effects.
const fs = require('node:fs');
const path = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const {buildCatalog} = require('../api/services/travel-data');
const {publicPoint} = require('../backend/services/coordinate-review');
const {catalogue,compile} = require('../public/js/planner-access');

function review(place,access) {
  const id = place.place_id;
  const entries = access.lookup(place);
  const name = place.name;
  const missing = place.lat == null || place.lng == null || place.coord_status !== 'verified';
  let priority = 4, reason = 'Chưa có hồ sơ lối riêng', need = 'Kiểm tra tuyến trực tiếp khi lập lịch';
  if (place.ferry_required || /bến (tàu|phà)|cảng|cáp treo|nhà ga|sân bay/i.test(name)) {
    priority = 2;
    reason = 'Cần rà soát điểm chuyển phương tiện';
    need = 'Đúng nhà ga hoặc cặp bến, tuyến, chiều, phương tiện, quyền sử dụng hình tuyến';
  } else if (/đảo|hồ |rừng|đỉnh |thác|hang |núi |vườn quốc gia|khu du lịch|khu di tích|công viên|bãi |biển |chùa|bảo tàng|cổng |bãi đỗ|đi bộ/i.test(name)) {
    priority = 3;
    reason = 'Cần kiểm tra đường tiếp cận';
    need = 'Đường xe, cổng, bãi đỗ hoặc điểm trả khách, lối đi bộ và vật cản';
  }
  if (missing) {
    priority = Math.min(priority,2);
    reason = 'Ghim thiếu hoặc chưa xác minh';
    need = 'Đối chiếu tọa độ đúng chi nhánh trước. ' + need;
  }
  if (entries.length) {
    priority = 1;
    reason = 'Có điểm đường bộ đã đối chiếu';
    need = entries.map(e=>e.gap || 'Kiểm tra từng đoạn bằng dịch vụ định tuyến').join(' / ');
  }
  return {priority,placeId:id,branch:place.former_province || place.destination_name,
    destinationId:place.destination_id,name,coordStatus:place.coord_status,reason,need,
    ids:entries.map(e=>e.id).join(', '),sources:entries.flatMap(e=>[e.source,e.reference]).filter(Boolean).join(' ')};
}

function audit(db,candidate = catalogue) {
  const access = compile(candidate);
  const destinations = db.prepare('SELECT * FROM destinations WHERE is_active=1 ORDER BY id').all();
  const candidates = db.prepare(`SELECT c.* FROM candidate_places c LEFT JOIN destinations d ON c.destination_id=d.id
    WHERE c.is_active=1 AND (c.destination_id IS NULL OR d.is_active=1) ORDER BY c.place_id`).all().map(publicPoint);
  const {attractions} = buildCatalog(destinations,candidates.filter(c=>!c.place_id.includes(':cui:')));
  const places = new Map(candidates.filter(c=>!['closed','temp_closed'].includes(c.open_status)).map(c=>[c.place_id,c]));
  for (const p of attractions) if (!places.has(p.id)) places.set(p.id,{...p,place_id:p.id,
    lat:p.latitude,lng:p.longitude,destination_id:p.destinationId,destination_name:p.destinationName,
    coord_status:p.coord_status || (p.approximate ? 'missing' : 'verified')});
  const errors = access.errors.slice();
  for (const entry of candidate.entries) {
    const p = places.get(entry.placeId);
    if (!p || p.coord_status !== 'verified' || p.lat !== entry.pin?.[0] || p.lng !== entry.pin?.[1]) errors.push(entry.id);
    if (p?.access_point && !catalogue.entries.some(e=>e.id===entry.id)) errors.push('admin:'+entry.id);
  }
  const rows = [...places.values()].map(p=>review(p,access)).sort((a,b)=>a.priority-b.priority || a.placeId.localeCompare(b.placeId));
  const index = data => new Map([...data.entries,...(data.crossings || [])].map(e=>[e.id || [e.line,e.from,e.to].join('/'),JSON.stringify(e)]));
  const prev = index(catalogue), next = index(candidate);
  const diff = {added:[],changed:[],removed:[]};
  for (const [id,value] of next) {
    if (!prev.has(id)) diff.added.push(id);
    else if (value !== prev.get(id)) diff.changed.push(id);
  }
  for (const id of prev.keys()) if (!next.has(id)) diff.removed.push(id);
  const reviewed = rows.filter(r=>r.ids).length;
  return {summary:{destinations:destinations.length,total:rows.length,reviewed,withoutEntry:rows.length-reviewed,
    missingPin:rows.filter(r=>r.coordStatus!=='verified').length,errors,diff},rows};
}

if (require.main === module) {
  const root = path.resolve(__dirname,'..');
  const db = new DatabaseSync(path.join(root,'database/travelmate.db'),{readOnly:true});
  try {
    db.exec('PRAGMA query_only=ON');
    const candidate = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2],'utf8')) : catalogue;
    const result = audit(db,candidate);
    const out = path.join(root,'reports/access-routes');
    fs.mkdirSync(out,{recursive:true});
    const base = path.join(out,process.argv[2] ? 'preview' : 'catalogue');
    fs.writeFileSync(base+'.json',JSON.stringify(result,null,2)+'\n');
    const cell = s => '"' + String(s??'').replace(/^([=+@-])/,"'$1").replaceAll('"','""') + '"';
    const lines = [Object.keys(result.rows[0]),...result.rows.map(row=>Object.values(row))];
    fs.writeFileSync(base+'.csv','\uFEFF'+lines.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n');
    console.log(result.summary);
    if (result.summary.errors.length) process.exitCode = 1;
  } finally { db.close(); }
}
module.exports = {audit};
