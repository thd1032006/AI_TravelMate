// The browser and trip API evaluate the same ordered pairs. A transfer belongs to B.
(function () {
  'use strict';
  const modes = ['car','motorbike','bike','foot'];
  const intercity = {plane:'Máy bay', train:'Tàu hỏa', car:'Ô tô', motorbike:'Xe máy', bus:'Xe khách',
    bike:'Xe đạp',foot:'Đi bộ',ferry:'Tàu thủy / phà',other:'Khác'};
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
  function localPair(a,b) {
    return !a.isIntercityTransit && !b.isIntercityTransit &&
      (!a.destination_name || !b.destination_name || a.destination_name===b.destination_name);
  }
  function pair(a,b,mode) {
    const from = endpoint(a,'out'), to = endpoint(b,'in');
    const key = JSON.stringify([mode,...[from,to].map((p,i)=>[point(p),p?.placeId,p?.accessChoice?.[i?'in':'out'],
      !!p?.ferryRequired,!!p?.accessUnknown,p?.name || p?.place || p?.title])]);
    const separate = !a.isIntercityTransit && !b.isIntercityTransit && !localPair(a,b);
    return {from,to,mode,key,missing:separate || !point(from) || !point(to)};
  }
  function activityError(a) {
    if (!types.includes(a.type)) return 'Chọn loại hoạt động.';
    if (a.isIntercityTransit) {
      if (a.placeId || a.place_id) return 'Chọn lại hai đầu chặng.';
      if (a.type !== 'other' || !Object.hasOwn(intercity,a.transportMode)) return 'Chọn phương tiện liên tỉnh.';
      const ends = [a.departureTerminal,a.arrivalTerminal];
      if (!a.aiSuggested && (!ends.every(e=>typeof e?.name==='string' && e.name.trim()) ||
          ends[0].name.trim()===ends[1].name.trim())) return 'Nhập điểm bắt đầu và điểm đến khác nhau.';
      if (ends.some(point) && (!ends.every(point) || !meters(...ends.map(point)))) return 'Kiểm tra lại hai đầu chặng.';
    } else {
      if (!a.destination_name || !a.title?.trim?.()) return 'Chọn tỉnh/thành và nhập tên hoạt động.';
      if (a.aiSuggested) {
        if ((a.lat!=null || a.lng!=null || a.placeId) && !point(a)) return 'Kiểm tra lại tọa độ gợi ý.';
      } else {
        if (a.type === 'other' && !a.attachLocation && (point(a) || a.address)) return 'Bật Gắn vị trí trên bản đồ để xác nhận ghim.';
        if (a.type === 'sightseeing' && !a.placeId && !a.tourismType) return 'Chọn loại hình du lịch cho điểm tham quan mới.';
        if ((a.type !== 'other' || a.attachLocation) && (!point(a) || !Number.isFinite(a.lat) || !Number.isFinite(a.lng))) return 'Hãy xác nhận ghim trên bản đồ.';
        if (((a.type!=='other' && !a.placeId) || a.attachLocation) && !a.address?.trim?.())
          return 'Nhập địa chỉ cụ thể và xác nhận ghim.';
      }
    }
    const start = minutes(a.start_time), end = minutes(a.end_time);
    if (start == null || end == null) return 'Nhập giờ bắt đầu và giờ kết thúc.';
    if (end <= start) return 'Giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.';
    return '';
  }
  function evaluate(a,b,mode,route) {
    const {key,missing} = pair(a,b,mode);
    const timelineOnly = (a.isIntercityTransit || b.isIntercityTransit) && (missing || (route && route.status!=='ok'));
    const suggested = a.aiSuggested || b.aiSuggested;
    const gap = minutes(b.start_time)-minutes(a.end_time);
    // A named transit or flexible suggestion has no road distance. Keep the
    // time window in the proposal without presenting it as a measured route.
    if (timelineOnly || (suggested && (missing || !route || route.status!=='ok'))) {
      return {key,scheduled:true,earliest:a.end_time,minutes:Math.max(0,gap),
        error:minutes(b.start_time)!=null && gap<0 ? 'Giờ bắt đầu phải sau hoạt động trước.' : ''};
    }
    const reason = missing ? (!localPair(a,b) ? 'Chuyển tỉnh/thành.' : 'Hoạt động không gắn vị trí.') : route?.reason || 'Không tính được tuyến.';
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
    if (error && a.aiSuggested && b.aiSuggested && gap>=0)
      return {...state,earliest,advisory:'Khoảng nghỉ trong lịch AI ngắn hơn thời gian di chuyển.'};
    return {...state,earliest,error};
  }
  function summary(state,route) {
    if (state.scheduled) return state.error || 'Theo lịch trình · '+state.minutes+' phút chuyển tiếp';
    const text = state.manual ? (state.minutes==null ? '' : state.reason + ' Chuyển tiếp tự nhập') :
      route?.status === 'ok' ? (route.distance/1000).toLocaleString('vi',{maximumFractionDigits:2}) + ' km' : '';
    return [text, state.minutes != null && state.minutes+' phút', state.earliest && 'Sớm nhất '+state.earliest,
      state.error || state.advisory].filter(Boolean).join(' · ');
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
  const api = {modes,intercity,types,minutes,clock,point,meters,endpoint,pair,localPair,activityError,evaluate,summary,clearTime,remove,reconcile};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.ManualSchedule = api;
})();
