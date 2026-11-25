'use strict';

/**
 * Rebuild public/vietnam-provinces.geojson for 34 official units (Nghị quyết 202/2025/QH15
 * & Quyết định 19/2025/QĐ-TTg) from the topologically exact 63-province GeoJSON in git commit fc61c36.
 *
 * Dissolves shared directed edges between merged provinces so internal former borders disappear
 * while preserving coastlines, islands, Hoàng Sa (Đà Nẵng), and Trường Sa (Khánh Hòa).
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { ADMIN_UNITS_34, ADMIN_REFORM_META } = require('../database/vietnam-admin-2025');

const OUTPUT_PATH = path.join(__dirname, '..', 'public', 'vietnam-provinces.geojson');

function loadSource63() {
  const raw = execFileSync('git', ['show', 'fc61c36:public/vietnam-provinces.geojson'], {
    cwd: path.join(__dirname, '..'),
    maxBuffer: 50 * 1024 * 1024
  }).toString('utf8');
  return JSON.parse(raw);
}

function ringSignedArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    area += (x1 * y2 - x2 * y1);
  }
  return area / 2;
}

function normalizeRingOrientation(ring, wantCCW) {
  const area = ringSignedArea(ring);
  const isCCW = area > 0;
  if (isCCW !== wantCCW) {
    return [...ring].reverse();
  }
  return ring;
}

function pointKey(pt) {
  return `${pt[0]},${pt[1]}`;
}

function edgeKey(a, b) {
  return `${pointKey(a)}|${pointKey(b)}`;
}

function extractPolygons(feature) {
  const geom = feature.geometry;
  if (!geom) return [];
  if (geom.type === 'Polygon') return [geom.coordinates];
  if (geom.type === 'MultiPolygon') return geom.coordinates;
  return [];
}

/**
 * Topologically dissolve polygons that share exact boundary vertices.
 * For any two adjacent polygons sharing an edge A->B and B->A (after normalizing exterior rings CCW
 * and hole rings CW), opposite edges cancel cleanly, leaving only exterior boundaries & true holes.
 */
function dissolvePolygons(polygons) {
  if (polygons.length <= 1) return polygons;

  const directedEdges = new Map(); // "a|b" -> { a, b, count }

  for (const poly of polygons) {
    poly.forEach((rawRing, ringIdx) => {
      if (!Array.isArray(rawRing) || rawRing.length < 4) return;
      // Exterior ring: CCW (+area), Hole ring: CW (-area)
      const ring = normalizeRingOrientation(rawRing, ringIdx === 0);
      for (let i = 0; i < ring.length - 1; i++) {
        const a = ring[i];
        const b = ring[i + 1];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        const revKey = edgeKey(b, a);
        const existingRev = directedEdges.get(revKey);
        if (existingRev && existingRev.count > 0) {
          existingRev.count -= 1;
          if (existingRev.count === 0) directedEdges.delete(revKey);
        } else {
          const fwdKey = edgeKey(a, b);
          const existingFwd = directedEdges.get(fwdKey);
          if (existingFwd) existingFwd.count += 1;
          else directedEdges.set(fwdKey, { a, b, count: 1 });
        }
      }
    });
  }

  // Build adjacency list from remaining directed edges
  const outgoing = new Map(); // pointKey -> array of { b, used }
  const allEdges = [];
  for (const edge of directedEdges.values()) {
    for (let c = 0; c < edge.count; c++) {
      const rec = { a: edge.a, b: edge.b, ka: pointKey(edge.a), kb: pointKey(edge.b), used: false };
      allEdges.push(rec);
      if (!outgoing.has(rec.ka)) outgoing.set(rec.ka, []);
      outgoing.get(rec.ka).push(rec);
    }
  }

  // Trace closed rings
  const rings = [];
  for (const startEdge of allEdges) {
    if (startEdge.used) continue;
    const ring = [startEdge.a];
    let curr = startEdge;
    let safety = 0;
    while (curr && !curr.used && safety < allEdges.length + 5) {
      curr.used = true;
      ring.push(curr.b);
      safety++;
      if (curr.kb === startEdge.ka) break;
      const candidates = outgoing.get(curr.kb) || [];
      // Pick unused outgoing edge; if branching (pinch point), pick sharpest right turn to avoid figure-8
      const unused = candidates.filter(e => !e.used);
      if (!unused.length) break;
      if (unused.length === 1) {
        curr = unused[0];
      } else {
        const dxIn = curr.b[0] - curr.a[0];
        const dyIn = curr.b[1] - curr.a[1];
        const inAngle = Math.atan2(dyIn, dxIn);
        unused.sort((e1, e2) => {
          const a1 = (Math.atan2(e1.b[1] - e1.a[1], e1.b[0] - e1.a[0]) - inAngle + 3 * Math.PI) % (2 * Math.PI);
          const a2 = (Math.atan2(e2.b[1] - e2.a[1], e2.b[0] - e2.a[0]) - inAngle + 3 * Math.PI) % (2 * Math.PI);
          return a2 - a1;
        });
        curr = unused[0];
      }
    }
    if (ring.length >= 4 && pointKey(ring[0]) === pointKey(ring[ring.length - 1])) {
      rings.push(ring);
    }
  }

  // Separate outer rings (area > 0) and hole rings (area < 0)
  const outers = [];
  const holes = [];
  for (const ring of rings) {
    const area = ringSignedArea(ring);
    if (Math.abs(area) < 1e-12) continue;
    if (area > 0) outers.push([ring]);
    else holes.push(ring);
  }

  // Attach any hole ring to the smallest enclosing outer ring
  for (const hole of holes) {
    const pt = hole[0];
    let bestIdx = -1;
    let bestArea = Infinity;
    for (let i = 0; i < outers.length; i++) {
      if (pointInRing(pt, outers[i][0])) {
        const a = Math.abs(ringSignedArea(outers[i][0]));
        if (a < bestArea) {
          bestArea = a;
          bestIdx = i;
        }
      }
    }
    if (bestIdx >= 0) outers[bestIdx].push(hole);
  }

  return outers;
}

function pointInRing(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-15) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInFeature(lat, lng, feature) {
  const polys = extractPolygons(feature);
  for (const poly of polys) {
    if (pointInRing([lng, lat], poly[0])) {
      let inHole = false;
      for (let h = 1; h < poly.length; h++) {
        if (pointInRing([lng, lat], poly[h])) { inHole = true; break; }
      }
      if (!inHole) return true;
    }
  }
  return false;
}

function main() {
  const src63 = loadSource63();
  const byName = new Map();
  for (const f of src63.features) {
    const name = f.properties.Name;
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(f);
  }

  const usedSources = new Set();
  const features = [];

  for (const unit of ADMIN_UNITS_34) {
    const allPolys = [];
    for (const srcName of unit.geoSources) {
      const matched = byName.get(srcName);
      if (!matched || !matched.length) {
        throw new Error(`Missing source polygon "${srcName}" for ${unit.name}`);
      }
      usedSources.add(srcName);
      for (const f of matched) {
        allPolys.push(...extractPolygons(f));
      }
    }

    const dissolved = unit.merged ? dissolvePolygons(allPolys) : allPolys;
    if (!dissolved.length) {
      throw new Error(`Dissolved geometry empty for ${unit.name}`);
    }

    // Verify area conservation (dissolved area must match sum of constituent polygon areas within 0.5%)
    const polyArea = polys => polys.reduce((sum, p) => sum + Math.abs(ringSignedArea(p[0])) - p.slice(1).reduce((hs, h) => hs + Math.abs(ringSignedArea(h)), 0), 0);
    const rawArea = polyArea(allPolys);
    const newArea = polyArea(dissolved);
    const ratio = rawArea > 0 ? newArea / rawArea : 1;
    const finalPolys = (ratio >= 0.995 && ratio <= 1.005) ? dissolved : allPolys;
    if (finalPolys !== dissolved) {
      console.warn(`⚠️ Area ratio ${ratio.toFixed(4)} for ${unit.name}, keeping exact MultiPolygon union.`);
    }

    features.push({
      type: 'Feature',
      properties: {
        Name: unit.name === 'Hồ Chí Minh' ? 'TP. Hồ Chí Minh' : unit.name,
        official_name: unit.officialName,
        admin_code: unit.adminCode,
        map_code: unit.mapCode,
        destination_id: unit.destinationId,
        region: unit.region,
        merged: unit.merged,
        former_provinces: unit.formerUnits.map(f => f.name),
        source: `${ADMIN_REFORM_META.resolution}; ${ADMIN_REFORM_META.decision}`
      },
      geometry: {
        type: 'MultiPolygon',
        coordinates: finalPolys
      }
    });
  }

  const unused = [...byName.keys()].filter(name => !usedSources.has(name));
  if (unused.length) {
    throw new Error(`Unmapped source GeoJSON provinces: ${unused.join(', ')}`);
  }

  // Geometric point-in-polygon verification across critical merged & island zones
  const checks = [
    ['Chùa Côn Sơn (Hải Dương cũ -> Hải Phòng)', 21.1505, 106.3821, 'Hải Phòng'],
    ['Đảo Cát Bà (Hải Phòng)', 20.7270, 107.0480, 'Hải Phòng'],
    ['Phố cổ Đồng Văn (Hà Giang cũ -> Tuyên Quang)', 23.2775, 105.3627, 'Tuyên Quang'],
    ['Tân Trào (Tuyên Quang)', 21.7734, 105.4590, 'Tuyên Quang'],
    ['Măng Đen (Kon Tum cũ -> Quảng Ngãi)', 14.6020, 108.2880, 'Quảng Ngãi'],
    ['TP Quảng Ngãi (Quảng Ngãi)', 15.1205, 108.7923, 'Quảng Ngãi'],
    ['Quy Nhơn (Bình Định cũ -> Gia Lai)', 13.7829, 109.2196, 'Gia Lai'],
    ['Pleiku (Gia Lai)', 13.9833, 108.0000, 'Gia Lai'],
    ['Phan Rang (Ninh Thuận cũ -> Khánh Hòa)', 11.5643, 108.9886, 'Khánh Hòa'],
    ['Nha Trang (Khánh Hòa)', 12.2450, 109.1800, 'Khánh Hòa'],
    ['Tuy Hòa (Phú Yên cũ -> Đắk Lắk)', 13.0955, 109.3209, 'Đắk Lắk'],
    ['Buôn Ma Thuột (Đắk Lắk)', 12.6667, 108.0500, 'Đắk Lắk'],
    ['Gia Nghĩa (Đắk Nông cũ -> Lâm Đồng)', 12.0042, 107.6907, 'Lâm Đồng'],
    ['Phan Thiết (Bình Thuận cũ -> Lâm Đồng)', 10.9289, 108.1021, 'Lâm Đồng'],
    ['Đà Lạt (Lâm Đồng)', 11.9404, 108.4583, 'Lâm Đồng'],
    ['Hội An (Quảng Nam cũ -> Đà Nẵng)', 15.8801, 108.3380, 'Đà Nẵng'],
    ['Phong Nha (Quảng Bình cũ -> Quảng Trị)', 17.5906, 106.2833, 'Quảng Trị'],
    ['Vũng Tàu (BR-VT cũ -> TP.HCM)', 10.3460, 107.0843, 'TP. Hồ Chí Minh'],
    ['Thủ Dầu Một (Bình Dương cũ -> TP.HCM)', 10.9804, 106.6519, 'TP. Hồ Chí Minh'],
    ['Đồng Xoài (Bình Phước cũ -> Đồng Nai)', 11.5350, 106.8832, 'Đồng Nai'],
    ['Tân An (Long An cũ -> Tây Ninh)', 10.5359, 106.4136, 'Tây Ninh'],
    ['Phú Quốc (Kiên Giang cũ -> An Giang)', 10.2270, 103.9630, 'An Giang'],
    ['Bến Tre (Bến Tre cũ -> Vĩnh Long)', 10.2434, 106.3756, 'Vĩnh Long'],
    ['Vị Thanh (Hậu Giang cũ -> Cần Thơ)', 9.7845, 105.4701, 'Cần Thơ'],
    ['Bạc Liêu (Bạc Liêu cũ -> Cà Mau)', 9.2941, 105.7278, 'Cà Mau']
  ];

  const featByName = new Map(features.map(f => [f.properties.Name, f]));
  for (const [label, lat, lng, expected] of checks) {
    const feat = featByName.get(expected);
    if (!feat || !pointInFeature(lat, lng, feat)) {
      const actual = features.find(f => pointInFeature(lat, lng, f))?.properties.Name || 'NONE';
      throw new Error(`Geometry check FAILED for ${label}: expected ${expected}, got ${actual}`);
    }
  }

  // Verify Hoàng Sa & Trường Sa island polygons preserved
  const dnCoords = featByName.get('Đà Nẵng').geometry.coordinates;
  const hasHoangSa = dnCoords.some(poly => poly[0].some(([lng, lat]) => lng > 111 && lat > 15.5));
  const khCoords = featByName.get('Khánh Hòa').geometry.coordinates;
  const hasTruongSa = khCoords.some(poly => poly[0].some(([lng, lat]) => lng > 111 && lat < 12.5));
  if (!hasHoangSa || !hasTruongSa) {
    throw new Error(`Island sovereignty check failed: HoangSa=${hasHoangSa}, TruongSa=${hasTruongSa}`);
  }

  const output = {
    type: 'FeatureCollection',
    name: 'vietnam_34_provinces_2025',
    metadata: ADMIN_REFORM_META,
    features
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output));
  console.log(`✅ Built ${OUTPUT_PATH}: ${features.length} dissolved official 2025 provinces/cities, all ${checks.length} geometry checks + Hoàng Sa & Trường Sa PASSED!`);
}

if (require.main === module) {
  main();
}
module.exports = { main };
