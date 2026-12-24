// The browser and trip API evaluate the same ordered pairs. A transfer belongs to B.
(function () {
  'use strict';
  const modes = ['car','motorbike','bike','foot'];
  const intercity = {plane:'Máy bay', train:'Tàu hỏa', car:'Ô tô', motorbike:'Xe máy', bus:'Xe khách'};
  const types = ['sightseeing','food','accommodation','other'];
  function minutes(value) {
    if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
    return Number(value.slice(0,2))*60 + Number(value.slice(3));
  }
  const clock = n => [Math.floor(n/60), n%60].map(x=>String(x).padStart(2,'0')).join(':');
  function point(a) {
    const lat = a?.lat ?? a?.latitude, lng = a?.lng ?? a?.longitude;
    return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat)<=90 && Math.abs(lng)<=180 && (lat || lng)
      ? [lat,lng] : null;
  }
  function meters(a,b) {
    const rad = n => n*Math.PI/180;
    const h = Math.sin(rad(a[0]-b[0])/2)**2 + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(a[1]-b[1])/2)**2;
    return 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  function endpoint(a, direction) {
    return a.isIntercityTransit ? (direction === 'out' ? a.arrivalTerminal : a.departureTerminal) : a;
  }
  function pair(a,b,mode) {
    const from = endpoint(a,'out'), to = endpoint(b,'in');
    const key = JSON.stringify([mode,...[from,to].map((p,i)=>[point(p),p?.placeId,p?.accessChoice?.[i?'in':'out'],
      !!p?.ferryRequired,!!p?.accessUnknown,p?.name || p?.place || p?.title])]);
    return {from,to,mode,key,missing:!point(from) || !point(to)};
  }
  function activityError(a) {
    if (!types.includes(a.type)) return 'Chọn loại hoạt động.';
    if (a.isIntercityTransit) {
      if (a.placeId || a.place_id) return 'Chọn lại hai đầu chặng.';
      if (a.type !== 'other' || !Object.hasOwn(intercity,a.transportMode)) return 'Chọn phương tiện liên tỉnh.';
      const ends = [a.departureTerminal,a.arrivalTerminal];
      if (!ends.every(e=>e?.name?.trim?.() && Number.isFinite(e.lat) && Number.isFinite(e.lng) && point(e)) || !meters(...ends.map(point)))
        return 'Nhập tên và xác nhận hai ghim khác nhau cho chặng liên tỉnh.';
    } else {
      if (!a.destination_name || !a.title?.trim?.()) return 'Chọn tỉnh/thành và nhập tên hoạt động.';
      if (a.type === 'other' && !a.attachLocation && (point(a) || a.address)) return 'Bật Gắn vị trí trên bản đồ để xác nhận ghim.';
      if (a.type === 'sightseeing' && !a.placeId) return 'Chọn địa điểm tham quan từ danh mục.';
      if ((a.type !== 'other' || a.attachLocation) && (!point(a) || !Number.isFinite(a.lat) || !Number.isFinite(a.lng))) return 'Hãy xác nhận ghim trên bản đồ.';
      if ((['food','accommodation'].includes(a.type) && !a.placeId || a.attachLocation) && !a.address?.trim?.())
        return 'Nhập địa chỉ cụ thể và xác nhận ghim.';
    }
    const start = minutes(a.start_time), end = minutes(a.end_time);
    if (start == null || end == null) return 'Nhập giờ bắt đầu và giờ kết thúc.';
    if (end <= start) return 'Giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.';
    return '';
  }
  function evaluate(a,b,mode,route) {
    const {key,missing} = pair(a,b,mode);
    const reason = missing ? 'Hoạt động không gắn vị trí.' : route?.reason || 'Không tính được tuyến.';
    if (!missing && !route) return {pending:true,error:'Đang tính tuyến…'};
    const manual = missing || route.status !== 'ok';
    const n = manual ? (b.transfer?.key === key ? b.transfer.minutes : null) : Math.ceil(route.duration/60);
    const state = {manual,reason,key};
    if (!Number.isInteger(n) || n<0 || (manual && n>1439))
      return {...state,error:reason + ' Nhập số phút chuyển tiếp (0 nếu không cần di chuyển).'};
    state.minutes = n;
    const end = minutes(a.end_time);
    if (end == null) return {...state,error:'Nhập lại giờ kết thúc của ' + a.title + '.'};
    if (end+n >= 1439) return {...state,error:'Không còn đủ giờ trong ngày. Hãy chuyển ' + b.title + ' sang ngày sau.'};
    const earliest = clock(end+n);
    const error = (minutes(b.start_time) ?? -1) < end+n
      ? 'Bạn cần ' + n + ' phút để đến ' + b.title + '. Giờ bắt đầu sớm nhất là ' + earliest + '. Hãy chọn ' + earliest + ' hoặc muộn hơn.' : '';
    return {...state,earliest,error};
  }
  function summary(state,route) {
    const text = state.manual ? (state.minutes==null ? '' : state.reason + ' Chuyển tiếp tự nhập') :
      route?.status === 'ok' ? (route.distance/1000).toLocaleString('vi',{maximumFractionDigits:2}) + ' km' : '';
    return [text, state.minutes != null && state.minutes+' phút', state.earliest && 'Sớm nhất '+state.earliest,
      state.error].filter(Boolean).join(' · ');
  }
  function clearTime(a) {
    return {...a,start_time:'',end_time:'',startTime:'',endTime:'',time:'',transfer:null};
  }
  function remove(list,index) {
    return list.filter((_,i)=>i!==index).map((a,i)=>index===0 || i===index ? clearTime(a) : a);
  }
  function reconcile(days,mode) {
    return days.map(day=>({...day,activities:day.activities.map((b,i,list)=>
      b.transfer && (!i || b.transfer.key !== pair(list[i-1],b,mode).key) ? {...b,transfer:null} : b)}));
  }
  const api = {modes,intercity,types,minutes,clock,point,meters,endpoint,pair,activityError,evaluate,summary,clearTime,remove,reconcile};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.ManualSchedule = api;
})();
