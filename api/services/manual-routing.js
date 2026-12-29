'use strict';
const directions = require('./directions');
const {point, meters, modes} = require('../../public/js/manual-schedule');
const access = require('../../public/js/planner-access');
const profiles = {car:'car/route/v1/driving',bike:'bike/route/v1/cycling',foot:'foot/route/v1/foot'};
const cache = new Map(), pending = new Map();
const unavailable = {status:'unavailable',reason:'Chưa tìm được tuyến phù hợp. Kiểm tra ghim hoặc thử lại.'};
const temporary = {status:'unavailable',retryable:true,reason:'Dịch vụ tìm đường tạm thời không phản hồi.'};
let osrmResumeAt = 0;

function busy(seconds) {
  return {status:'unavailable',retryAfter:seconds,reason:'Dịch vụ tìm đường đang bận. Vui lòng thử lại sau '+seconds+' giây.'};
}

async function road(points,mode) {
  try {
    const {data} = await directions(points,mode);
    let path = data?.path, leg = data?.legs?.[0];
    // A Google timeout or a distant road snap should not strand a user pin.
    // Try only an equivalent routing profile and retain the exact marker.
    const nearPins = path => Array.isArray(path) && path.length>=2 &&
      path.every(p=>Array.isArray(p) && point({lat:p[0],lng:p[1]})) &&
      meters(points[0],path[0])<=100 && meters(points[1],path.at(-1))<=100;
    if (profiles[mode] && (data?.status!=='ok' || !nearPins(path))) {
      if (osrmResumeAt > Date.now()) return busy(Math.ceil((osrmResumeAt-Date.now())/1000));
      const coordinates = points.map(([lat,lng])=>lng+','+lat).join(';');
      const url = 'https://routing.openstreetmap.de/routed-'+profiles[mode]+'/'+coordinates;
      const response = await fetch(url+'?geometries=geojson&overview=full&steps=true', {
        signal:AbortSignal.timeout(6000),redirect:'error', headers:{'User-Agent':'TravelTrip/1.0'}
      });
      if (!response.ok) {
        const retry = response.headers?.get?.('Retry-After');
        if (response.status === 429 || retry) {
          const until = /^\d+$/.test(retry) ? Date.now()+Number(retry)*1000 : Date.parse(retry);
          osrmResumeAt = Math.max(osrmResumeAt, Number.isFinite(until) ? until : Date.now()+60000);
          return busy(Math.max(1, Math.ceil((osrmResumeAt-Date.now())/1000)));
        }
        return response.status >= 500 || response.status === 408 ? temporary : unavailable;
      }
      const route = (await response.json()).routes?.[0];
      path = route?.geometry?.coordinates?.map(([lng,lat])=>[lat,lng]);
      leg = route?.legs?.[0];
      if (leg?.steps?.some(step=>step.mode==='ferry')) return unavailable;
    } else if (data?.status !== 'ok') {
      if (data?.retryAfter) return busy(data.retryAfter);
      return data?.status === 'unavailable' ? temporary : unavailable;
    }
    if (!nearPins(path) ||
        leg?.ferry || ![leg?.distance,leg?.duration].every(n=>Number.isFinite(n) && n>0)) return unavailable;
    return {status:'ok',duration:leg.duration,distance:leg.distance,path};
  } catch { return temporary; }
}

async function routePair(from,to,mode) {
  if (!modes.includes(mode) || !point(from) || !point(to)) return unavailable;
  const points = [], gaps = [];
  for (const [place,dir] of [[from,'out'],[to,'in']]) {
    const entries = access.lookup(place);
    const entry = entries.find(e=>e.directions.includes(dir) && e.modes.includes(mode) &&
      (!place.accessChoice?.[dir] || place.accessChoice[dir]===e.id));
    if ((entries.length && !entry) || place.ferryRequired || (!entry && place.accessUnknown) || entry?.type==='pier')
      return {...unavailable,reason:'Chưa xác minh được lối tiếp cận cho phương tiện này.'};
    if (entry?.gap) gaps.push(entry.name + ' · ' + entry.gap);
    points.push(entry?.point || point(place));
  }
  if (!meters(...points) && !gaps.length) return {status:'ok',distance:0,duration:0,path:[]};
  const key = JSON.stringify([mode,points]);
  let result = cache.get(key);
  if (!result || result.expires<Date.now()) {
    if (!pending.has(key)) pending.set(key,road(points,mode).finally(()=>pending.delete(key)));
    result = await pending.get(key);
    if (result.status==='ok') {
      if (cache.size>=300) cache.delete(cache.keys().next().value);
      cache.set(key,{...result,expires:Date.now()+600000});
    }
  }
  // An approach with an unverified last mile can only supply a partial line.
  return gaps.length ? {...unavailable,path:result.path,reason:gaps.join(' ')} : result;
}

module.exports = {routePair};
