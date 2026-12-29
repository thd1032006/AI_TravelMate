'use strict';

window.createManualEditor = function ({$, M, nav, button, label, input, select, plan, editor, directory,
  resolve, center, update, refresh, photo, upload, imageUrl, feedback, commit, tourismLabels}) {
  const S = window.ManualSchedule;
  const dialog = $('planner-activity'), type = $('activity-type'), province = $('activity-province-select');
  const search = $('activity-place-search'), results = $('activity-results'), pin = $('manual-pin');
  const transit = $('manual-transit'), mode = $('manual-mode'), address = $('activity-address');
  const start = $('activity-start'), end = $('activity-end');
  const tourism = $('manual-tourism');
  tourism.replaceChildren(new Option('Chọn loại hình du lịch',''),
    ...Object.entries(tourismLabels).map(([code,name])=>new Option(name,code)));
  const routes = new Map(), pending = new Map();
  const lanes = new Map();
  const maps = new Map();
  // The same dialog also edits AI suggestions and trips created before manual scheduling.
  const originalTypes = [...type.options];
  const searchLabel = $('activity-search-head').querySelector('label');
  const originalLabel = [...searchLabel.childNodes];
  const originalAddress = $('activity-address-label').textContent;
  const originalPlaceholders = [search.placeholder,address.placeholder];

  function restoreSharedFields() {
    if (!dialog.classList.contains('manual-edit')) return;
    type.replaceChildren(...originalTypes);
    searchLabel.replaceChildren(...originalLabel);
    $('activity-address-label').textContent=originalAddress;
    [search.placeholder,address.placeholder]=originalPlaceholders;
    for (const id of ['activity-search-head','activity-place-search','activity-results',
      'activity-scope-hint','activity-location-status']) visible(id,true);
    for (const id of ['manual-transit-wrap','manual-terminals','manual-add-wrap',
      'manual-pin-wrap','manual-location','manual-timing','manual-tourism-wrap','manual-publish-note']) visible(id,false);
    tourism.required=false;
  }
  let state, queryVersion = 0, timer, airports;
  const visible = (id,show) => { $(id).hidden = !show; };
  const active = () => state && dialog.open && editor() === state;
  const isTransit = () => type.value==='other' && transit.checked;
  const fallback = () => state?.place && !state.place.aiSuggested
    ? imageUrl(state.place.catalogImage || state.place.image_url) ||
      (type.value==='sightseeing' && state.place.record_origin!=='planner'
        ? (window.journeyCover?.(province.value) || '/images/2027/ha-long.webp') : '')
    : '';

  // Opening a saved trip can request every leg in the same render. Limit each
  // mode separately so switching modes never waits behind the old itinerary.
  function enqueue(mode, task) {
    if (!lanes.has(mode)) lanes.set(mode, [Promise.resolve(), Promise.resolve()]);
    const slots = lanes.get(mode);
    const next = slots.shift().then(task);
    slots.push(next.catch(()=>{}));
    return next;
  }

  async function getTransfer(pair) {
    const clean = p => {
      const [lat,lng] = S.point(p);
      return {lat,lng,placeId:p.placeId ?? p.place_id,accessChoice:p.accessChoice,
        ferryRequired:p.ferryRequired,accessUnknown:p.accessUnknown};
    };
    const body = JSON.stringify({from:clean(pair.from),to:clean(pair.to),mode:pair.mode});
    const load = () => enqueue(pair.mode, async () => {
      try {
        const result = await API.request('/travel-data/transfer', {
          method:'POST',body,signal:AbortSignal.timeout(15000)
        });
        return result.data || {status:'unavailable'};
      } catch (err) {
        return {status:'unavailable',retryable:!err.status || err.status===408 || err.status>=500,
          reason:'Lỗi kết nối định tuyến.'};
      }
    });
    const route = await load();
    if (!route.retryable || route.retryAfter || window.navigator?.onLine===false) return route;
    await new Promise(resolve=>setTimeout(resolve,1500));
    const current = plan();
    const editing = active() && [$('manual-before'),$('manual-after')].some(field=>field.dataset.key===pair.key);
    const inPlan = current?.intraCityTransportMode===pair.mode && current.days.some(day=>
      day.activities.some((b,i,list)=>i && S.pair(list[i-1],b,pair.mode).key===pair.key));
    return (editing || inPlan) && window.navigator?.onLine!==false ? load() : route;
  }

  function retry(key) {
    const route = routes.get(key);
    if (!route || route.status==='ok' || pending.has(key) || route.retryAt>Date.now()) return;
    routes.delete(key);
    refresh();
  }

  // A cached result can only satisfy the exact ordered endpoints and local mode.
  function inspect(a,b,localMode) {
    const pair = S.pair(a,b,localMode);
    const {key,missing} = pair;
    if (routes.get(key)?.expires <= Date.now()) routes.delete(key);
    if (!missing && !routes.has(key) && !pending.has(key)) {
      const request = getTransfer(pair)
        .then(route=>{
          if (pending.get(key)!==request) return;
          pending.delete(key);
          const retryAt = Date.now()+(route.retryAfter || 0)*1000;
          routes.set(key,{...route,retryAt,expires:Math.max(retryAt,Date.now()+(route.status==='ok'?600000:30000))});
          if (routes.size>300) {
            for (const [id,r] of routes) if (r.expires<=Date.now()) routes.delete(id);
          }
          if (active() && [$('manual-before'),$('manual-after')].some(field=>field.dataset.key===key)) timing();
          refresh();
        });
      pending.set(key,request);
    }
    const route = routes.get(key);
    const result = S.evaluate(a,b,localMode,route);
    return {...result,key,route,text:S.summary(result,route)};
  }

  function problem(current) {
    for (const day of current.days) {
      for (const [i,a] of day.activities.entries()) {
        const error = S.activityError(a) || (i && inspect(day.activities[i-1],a,current.intraCityTransportMode).error);
        if (error) return 'Ngày '+day.day+' · '+a.title+' · '+error;
      }
    }
    return '';
  }

  function clearMaps() {
    for (const map of maps.values()) map.remove();
    maps.clear();
  }

  // A province can set the initial viewport, never the selected pin.
  function picker(root, key, value, fixed=false) {
    maps.get(key)?.remove();
    maps.delete(key);
    root.replaceChildren();
    const coords = nav('div',null,'manual-coordinates');
    const lat = input('number',value?.lat), lng = input('number',value?.lng);
    for (const field of [lat,lng]) field.step='any';
    coords.append(label('Vĩ độ',lat),label('Kinh độ',lng));
    const canvas = nav('div',null,'manual-pin-map');
    root.append(nav('p',fixed ? 'Vị trí từ danh mục · Kiểm tra ghim trước khi lưu.' :
      'Chạm bản đồ để đặt ghim hoặc nhập tọa độ rồi xác nhận.', 'planner-muted'),canvas);
    let map,marker;
    const show = p=>{
      if (!map) return;
      marker?.remove();
      marker = L.marker(p).addTo(map);
      map.setView(p, Math.max(map.getZoom(),15),{animate:false});
    };
    if (window.L) {
      const view = key==='point' && center(province.value);
      map = L.map(canvas,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false}).setView(S.point(value) || S.point(view) || [16.2,106.5],
        S.point(value)?15:S.point(view)?11:5);
      maps.set(key,map);
      const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
        attribution:'© OpenStreetMap contributors',maxZoom:19
      }).addTo(map);
      tiles.once('tileerror',()=>{
        if (maps.get(key)===map) root.append(nav('small','Không tải được một số ô bản đồ. Hãy kiểm tra tọa độ.','planner-warning'));
      });
      if (S.point(value)) show(S.point(value));
      requestAnimationFrame(()=>{ if (maps.get(key)===map) map.invalidateSize(); });
    } else canvas.hidden = true;
    if (fixed) {
      root.append(nav('small',value.lat+', '+value.lng));
      return;
    }
    const note = nav('small',value ? 'Đã xác nhận ghim.' : 'Chưa xác nhận ghim.');
    function accept() {
      const point = {lat:lat.valueAsNumber,lng:lng.valueAsNumber};
      if (!S.point(point)) { note.textContent = 'Nhập hai tọa độ hợp lệ.'; return; }
      state[key]=point;
      note.textContent='Đã xác nhận ghim.';
      show(S.point(point));
      timing();
    }
    map?.on('click',e=>{
      lat.value=e.latlng.lat.toFixed(6);
      lng.value=e.latlng.lng.toFixed(6);
      accept();
    });
    coords.oninput=()=>{
      state[key]=null;
      marker?.remove();
      note.textContent='Hãy xác nhận ghim mới.';
      timing();
    };
    root.append(coords,button('Xác nhận ghim',accept),note);
  }

  function provinces(value) {
    const current=plan();
    const all = [current.startingLocation,...current.destinations.map(d=>d.name)].map(resolve).filter(Boolean);
    const unique = new Map(all.map(d=>[d.adminCode || d.destinationId,d]));
    province.replaceChildren(...[...unique.values()].map(d=>new Option(d.name,d.name)));
    if (unique.size<34 && current.destinations.length<34) province.add(new Option('+ Thêm tỉnh/thành phố','+'));
    province.value=resolve(value)?.name || current.destinations[0].name;
    if (!province.value) province.selectedIndex=0;
    $('manual-add-province').replaceChildren(new Option('Chọn tỉnh/thành phố',''),
      ...directory().filter(d=>!unique.has(d.adminCode || d.destinationId)).map(d=>new Option(d.name,d.name)));
  }

  function resetPlace() {
    ++queryVersion;
    clearTimeout(timer);
    state.place=state.point=null;
    state.keepSuggestion=false;
    tourism.value='';
    results.replaceChildren();
    search.value=address.value='';
    $('activity-name').value='';
    pin.checked=false;
  }

  function choose(place) {
    ++queryVersion;
    state.keepSuggestion=false;
    state.place=place;
    state.point=M.coordinates(place);
    search.value=place.name;
    address.value=place.address || '';
    results.replaceChildren();
    fields();
  }

  function lookup(suggestion) {
    const version=++queryVersion;
    clearTimeout(timer);
    results.replaceChildren();
    if (!active() || !type.value || type.value==='other' || !province.value || province.value==='+') return;
    const params = new URLSearchParams({destination:province.value,activityType:type.value,q:search.value.trim(),
      scope:'day',scopeMode:'all',limit:'30'});
    results.textContent='Đang tìm…';
    timer=setTimeout(async()=>{
      try {
        const res=await API.request('/places/search?'+params);
        if (version!==queryVersion || !active()) return;
        if (!res.success) throw new Error();
        results.replaceChildren();
        if (suggestion) {
          const id=suggestion.place_id || suggestion.placeId || suggestion.id;
          const exact=res.data.filter(p=>p.name===suggestion.name);
          const match=res.data.find(p=>p.place_id===id) || (exact.length===1 && exact[0]);
          if (match) return choose(match);
          if (suggestion.fromAssistant && M.coordinates(suggestion)) {
            state.keepSuggestion=true;
            state.place={...suggestion,aiSuggested:true};
            state.point=M.coordinates(suggestion);
            address.value=suggestion.address || '';
            fields();
            return;
          }
        }
        for (const place of res.data) {
          const option=button(place.name,()=>choose(place),'planner-place-option');
          option.append(nav('small',[place.address || place.former_province, M.coordinates(place) ?
            'Có ghim' : 'Cần bổ sung ghim'].filter(Boolean).join(' · ')));
          results.append(option);
        }
        if (!results.children.length) results.textContent='Không có kết quả phù hợp tại '+province.value+'.';
      } catch {
        if (version===queryVersion && active()) results.replaceChildren(nav('p','Lỗi kết nối danh mục.'),button('Thử lại',()=>lookup(suggestion)));
      }
    },180);
  }

  async function terminals() {
    const root=$('manual-ends'), current=state, transport=mode.value;
    root.replaceChildren();
    if (!transport) return;
    if (transport==='plane' && !airports) {
      root.textContent='Đang tải sân bay…';
      try { airports=(await API.request('/places/airports')).data; } catch {}
      if (current!==state || !active() || transport!==mode.value || !isTransit()) return;
      root.replaceChildren();
      if (!airports) { root.append(button('Lỗi tải sân bay · Thử lại',terminals)); return; }
    }
    for (const [key,title] of [['departureTerminal','Điểm bắt đầu'],['arrivalTerminal','Điểm đến']]) {
      const box=nav('div',null,'manual-end'), existing=state[key];
      root.append(box);
      if (transport==='plane') {
        if (state.keepSuggestion && !existing) {
          const end=key==='departureTerminal' ? 'departure' : 'arrival';
          const code=state.activity?.flightInfo?.[end]?.airport?.iata;
          state[key]=airports.find(a=>a.iata===code);
        }
        const field=select([['','Chọn sân bay'],...airports.map(a=>[a.iata,a.name+' ('+a.iata+')'])],state[key]?.iata || '');
        field.onchange=()=>{ state.keepSuggestion=false; state[key]=airports.find(a=>a.iata===field.value); timing(); };
        box.append(label(title,field));
      } else {
        const endpoint=key==='departureTerminal' ? 'intercityFrom' : 'intercityTo';
        const name=input('text',existing?.name || (state.keepSuggestion && state.activity?.[endpoint]) || '');
        name.placeholder='Tên nhà ga, bến xe hoặc địa chỉ cụ thể';
        name.maxLength=120;
        name.oninput=()=>{ state.keepSuggestion=false; state[key+'Name']=name.value.trim(); timing(); };
        state[key+'Name']=name.value;
        box.append(label(title,name));
      }
    }
  }

  function fields() {
    clearMaps();
    const t=type.value, other=t==='other', leg=isTransit(), local=t && !leg;
    if (!t) $('manual-timing').hidden=true;
    for (const section of dialog.querySelectorAll('[data-manual-common]')) section.hidden=!t;
    $('activity-save-btn').disabled=!t;
    $('activity-feedback').textContent=t?'':'Chọn loại hoạt động để tiếp tục.';
    const catalog=local && !other, place=state.place;
    visible('manual-transit-wrap',other);
    visible('manual-terminals',leg);
    visible('activity-catalog-section',local);
    visible('manual-add-wrap',local && province.value==='+');
    for (const id of ['activity-search-head','activity-place-search','activity-results']) visible(id,catalog && !place);
    $('activity-search-head').querySelector('label').textContent = t==='food' ? 'Tên quán hoặc nhà hàng' :
      t==='accommodation' ? 'Tên nơi lưu trú' : 'Chọn địa điểm tham quan';
    search.placeholder='Nhập tên mới hoặc chọn từ danh mục';
    visible('activity-selected-card',catalog && place);
    visible('activity-clear-place',catalog && place);
    $('activity-selected-name').textContent=place?.name || '';
    $('activity-selected-meta').textContent=place?.address || '';
    visible('activity-name-field',other && local);
    visible('manual-pin-wrap',other && local);
    const custom=local && (other ? pin.checked : !place);
    const publish=custom && !other && !state.keepSuggestion;
    tourism.required=!!publish && t==='sightseeing';
    visible('manual-tourism-wrap',tourism.required);
    visible('manual-publish-note',publish);
    $('manual-publish-note').textContent = t === 'accommodation'
      ? (API.auth.getToken() ? 'Khi lưu hoạt động' : 'Khi đăng nhập và lưu chuyến đi') +
        ', tên, địa chỉ, tọa độ và ảnh bạn tải lên của điểm lưu trú mới sẽ được lưu vào cơ sở dữ liệu (chờ quản trị viên duyệt, không hiển thị công khai trên web; dùng cho gợi ý lập lịch). Ghi chú của bạn vẫn riêng tư.'
      : (API.auth.getToken() ? 'Khi lưu hoạt động' : 'Khi đăng nhập và lưu chuyến đi') +
        ', tên, địa chỉ, tọa độ và ảnh bạn tải lên của địa điểm mới sẽ gửi quản trị viên phê duyệt trước khi hiển thị công khai. Ghi chú của bạn vẫn riêng tư.';
    visible('activity-manual-fields',local && (other || custom));
    visible('activity-address-field',custom);
    const location=local && (custom || place);
    visible('manual-location',location);
    if (location) picker($('manual-location'),'point',state.point,!!place && !place.userPin && !!M.coordinates(place));
    if (leg) void terminals();
    photo();
    timing();
  }

  function candidate() {
    const t=type.value, a=state.activity, place=state.place;
    const notes=$('activity-notes').value.trim();
    const next={id:state.activityId,type:t,manualActivity:true,start_time:start.value,end_time:end.value,
      time:[start.value,end.value].join(' – '),notes,description:notes,
      estimatedCost:a?.estimatedCost ?? null};
    if (state.keepSuggestion) {
      if (isTransit()) return {...a,...next};
      const title=t==='other' ? $('activity-name').value.trim() : a?.title || place.name;
      return {...a,...next,aiSuggested:true,title,place:t==='other' ? title : a?.place || title,
        destination_name:province.value,address:address.value.trim(),
        lat:state.point?.lat ?? null,lng:state.point?.lng ?? null,
        ...(state.point ? {approximate:false,unverifiedVenue:false,coord_status:'verified',coordStatus:'verified',show_on_map:true} : {}),
        showOnMap:!!state.point,locationStatus:state.point?'verified':'unverified'};
    }
    if (isTransit()) {
      const terminal=key=>mode.value==='plane' ? state[key] : {name:state[key+'Name']};
      const departureTerminal=terminal('departureTerminal'), arrivalTerminal=terminal('arrivalTerminal');
      const title=[departureTerminal?.name,arrivalTerminal?.name].filter(Boolean).join(' → ');
      const distance=S.point(departureTerminal) && S.point(arrivalTerminal)
        ? S.meters(S.point(departureTerminal),S.point(arrivalTerminal)) : null;
      return {...next,title,place:title,transportMode:mode.value,transport:S.intercity[mode.value],
        isIntercityTransit:true,departureTerminal,arrivalTerminal,distanceMeters:distance};
    }
    const title=t==='other' ? $('activity-name').value.trim() : place?.name || search.value.trim();
    const data = {...next,title,place:title,destination_name:province.value};
    if (!place && t && t!=='other') {
      data.publishPlace=true;
      if (t==='sightseeing') data.tourismType=tourism.value;
    }
    if (t==='other' && !pin.checked) return data;
    if (t==='other') data.attachLocation=true;
    if (place) {
      data.placeId=data.place_id=place.place_id || place.placeId;
      data.record_origin=place.record_origin;
      data.catalogImage=fallback();
      data.userPin=!!place.userPin || !M.coordinates(place);
      data.ferryRequired=!!(place.ferry_required || place.ferryRequired);
      data.accessUnknown=!!(place.access_unknown || place.accessUnknown);
      if (place.accessChoice) data.accessChoice=place.accessChoice;
    }
    if (a?.placeId && a.placeId===data.placeId && a.title!==a.place) data.title=a.title;
    return {...data,address:address.value.trim(),...state.point, locationStatus:state.point?'verified':'unverified'};
  }

  function timing() {
    if (!active()) return;
    const day = plan().days.find(d=>d.id===state.dayId), i=state.index;
    const prev=day.activities[i-1], next=day.activities[i+(state.activity?1:0)];
    const item=candidate(), localMode=plan().intraCityTransportMode;
    $('manual-distance').textContent=item.distanceMeters ? (item.distanceMeters/1000).toFixed(1)+' km đường chim bay' : '';
    visible('manual-timing',!!type.value && (prev || next));
    if (prev && !state.editedStart) start.value='';
    let retry=false;
    function section(a,b,side,id,saved) {
      const field=$('manual-'+side), info=$('manual-'+id);
      info.textContent='';
      visible('manual-'+side+'-wrap',false);
      if (!a || !b || !type.value) return {};
      if (!item.aiSuggested && !item.isIntercityTransit && S.pair(a,b,localMode).missing && ((item.type!=='other' || item.attachLocation) &&
          !S.point(S.endpoint(item,a===item?'out':'in')))) {
        info.textContent='Xác nhận vị trí để tính thời gian di chuyển.';
        return {error:info.textContent};
      }
      const key=S.pair(a,b,localMode).key;
      if (field.dataset.key!==key) {
        field.dataset.key=key;
        field.value=saved?.key===key?saved.minutes:'';
      }
      const transfer={key,minutes:field.valueAsNumber};
      const result=inspect(a,{...b,transfer},localMode);
      visible('manual-'+side+'-wrap',result.manual);
      if (result.manual && result.route) retry=true;
      if (result.manual && Number.isInteger(transfer.minutes)) b.transfer=transfer;
      info.textContent=(side==='after'?'Tiếp theo · '+b.title+' · ':'')+result.text;
      if (side === 'before' && !state.editedStart) {
        start.value=result.earliest || '';
        item.start_time=start.value;
        item.time=[start.value,end.value].join(' – ');
        if (result.earliest) {
          result.error='';
          info.textContent=S.summary(result,result.route);
        }
      }
      return result;
    }
    const before=section(prev,item,'before','incoming',state.activity?.transfer);
    const following=next && {...next,transfer:null};
    const after=section(item,following,'after','outgoing',next?.transfer);
    visible('manual-retry',retry);
    return {before,after,item,following,day};
  }

  async function publish(item) {
    if (!item.publishPlace || item.placeId || item.aiSuggested || !API.auth.getToken()) return item;
    const {type,place:name,destination_name,address,lat,lng,tourismType} = item;
    const image = item.personalImage || null;
    const res=await API.request('/places/contribute',{method:'POST',
      body:JSON.stringify({type,name,destination_name,address,lat,lng,tourismType,image})});
    if (!res.data?.placeId) throw new Error('Chưa lưu được địa điểm mới.');
    const {publishPlace,...saved}=item;
    return {...saved,placeId:res.data.placeId,place_id:res.data.placeId,record_origin:'planner',catalogImage:image};
  }

  // A new catalogue ID changes the transfer key, never the confirmed pin.
  function linkPlace(list,index,saved,localMode) {
    if (list[index]===saved) return;
    list[index]=saved;
    for (const i of [index,index+1]) {
      if (!i || !list[i]?.transfer) continue;
      const key=S.pair(list[i-1],list[i],localMode).key;
      list[i]={...list[i],transfer:{...list[i].transfer,key}};
    }
  }

  async function save() {
    const current=state;
    if (!active() || state.saving) return;
    const fail=message=>feedback('activity-feedback',message,true);
    if (!type.value) return fail('Chọn loại hoạt động.');
    if (!isTransit() && (!province.value || province.value==='+')) return fail('Chọn tỉnh/thành phố.');
    const {before,after,item,following,day}=timing();
    const error = before.error || S.activityError(item) || (following?.start_time && after.error);
    if (error && !before.error && !S.activityError(item) && !current.activity?.start_time &&
        current.activity && following?.start_time && !after.pending) {
      fail(error);
      $('activity-feedback').append(button('Nhập lại giờ của '+following.title,()=>{
        const activities=day.activities.map(a=>a.id===following.id ? S.clearTime(a) : a);
        update({...plan(),days:plan().days.map(d=>d.id===day.id?{...d,activities}:d)});
        feedback('activity-feedback','Đã để trống giờ hoạt động sau. Bạn có thể lưu hoạt động này.');
        timing();
      }));
      return;
    }
    if (error) return fail(error);
    feedback('activity-feedback','');
    if (state.photoState.uploading || ($('activity-image').files.length && !state.photoState.pendingDataUrl))
      return fail('Đợi ảnh tải xong hoặc bỏ ảnh rồi thử lại.');
    state.saving=true;
    $('activity-save-btn').disabled=true;
    try {
      const ps=current.photoState;
      const image=ps.removed?null:ps.pendingDataUrl?await upload():ps.existingUrl;
      if (!active() || state!==current) return;
      if (!ps.removed && ps.pendingDataUrl && !image) return fail('Thử tải lại hoặc bỏ ảnh.');
      item.personalImage=image || null;
      item.imageUrl=item.image_url=image || item.catalogImage || null;
      const saved = await publish(item);
      if (!active() || state!==current) return;
      const activities=day.activities.slice();
      activities.splice(state.index,state.activity?1:0,item);
      if (following) activities[state.index+1]=following;
      linkPlace(activities,state.index,saved,plan().intraCityTransportMode);
      dialog.close();
      commit(saved,day,activities);
    } catch (error) {
      if (active() && state===current) fail(error.message || 'Chưa lưu được địa điểm. Hãy thử lại.');
    } finally {
      current.saving=false;
      $('activity-save-btn').disabled=false;
    }
  }

  function open(day,activity,index,place) {
    state=editor();
    state.index=activity?day.activities.indexOf(activity):index ?? day.activities.length;
    state.activityId=activity?.id || M.id();
    state.editedStart=!!activity?.start_time;
    state.keepSuggestion=!!activity?.aiSuggested;
    tourism.value=activity?.tourismType || '';
    state.photoState.existingUrl=activity?.personalImage || null;
    state.point=M.coordinates(activity);
    state.place=activity?.placeId || (activity?.aiSuggested && !activity.isIntercityTransit)
      ? {...activity,name:activity.place,image_url:activity.catalogImage}:null;
    state.departureTerminal=activity?.departureTerminal;
    state.arrivalTerminal=activity?.arrivalTerminal;
    type.replaceChildren(new Option('Chọn loại hoạt động',''),...S.types.map(t=>new Option(M.activityTypes[t],t)));
    type.value=activity?.type || '';
    transit.checked=!!activity?.isIntercityTransit;
    pin.checked=!!activity?.attachLocation;
    mode.value=activity?.transportMode || '';
    provinces(activity?.destination_name || place?.destination_name || place?.destinationName || place?.province);
    search.value=activity?.title || '';
    for (const side of ['before','after']) delete $('manual-'+side).dataset.key;
    $('activity-address-label').textContent='Địa chỉ cụ thể';
    $('activity-address').placeholder='Số nhà, đường, phường/xã';
    for (const id of ['activity-custom-title-wrap','activity-scope-hint','activity-location-status']) visible(id,false);
    dialog.showModal();
    fields();
    if (place && !place.name) {
      const desired=resolve(place.destination_name);
      if (desired && province.value!==desired.name) {
        province.value='+';
        feedback('activity-feedback','Chọn loại hoạt động, sau đó thêm '+desired.name+' vào hành trình.');
      }
    } else if (place) {
      type.value=place.entity_type==='venue' || place.type==='food' || place.venueId ? 'food' :
        place.category==='accommodation' || place.type==='accommodation' ? 'accommodation' : 'sightseeing';
      fields();
      search.value=place.name;
      lookup(place);
    }
    type.focus();
  }

  type.addEventListener('change',()=>{
    if (!active()) return;
    resetPlace();
    transit.checked=false;
    mode.value='';
    state.departureTerminal=state.arrivalTerminal=null;
    fields();
    lookup();
  });
  transit.onchange=()=>{ resetPlace(); fields(); };
  pin.onchange=()=>{ state.keepSuggestion=false; state.point=null; address.value=''; fields(); };
  mode.onchange=()=>{ state.keepSuggestion=false; state.departureTerminal=state.arrivalTerminal=null; fields(); };
  $('manual-add-province').onchange=e=>{
    const d=resolve(e.target.value);
    if (!d) return;
    const current=plan();
    if (current.destinations.length>=34) return;
    const destinations=[...current.destinations,{id:d.destinationId,name:d.name,adminCode:d.adminCode,scopeMode:'all'}];
    const destination=destinations.map(p=>p.name).join(' → ');
    const generatedTitle=M.defaultTitle(destination,current.duration,current.startingLocation);
    update({...current,destinations,destination,generatedTitle,
      title:current.title===current.generatedTitle?generatedTitle:current.title,
      endingLocation:current.returnToOrigin?current.startingLocation:d.name});
    provinces(d.name);
    resetPlace();
    fields();
    lookup();
  };
  $('manual-retry').onclick=()=>{
    const {before,after}=timing();
    for (const result of [before,after]) {
      if (result.manual && result.route && result.route.retryAt<=Date.now()) routes.delete(result.key);
    }
    timing();
  };
  for (const id of ['manual-before','manual-after','activity-name','activity-start','activity-end']) {
    $(id).addEventListener('input',()=>{
      if (!active()) return;
      if (id==='activity-start') state.editedStart=true;
      timing();
    });
  }
  dialog.addEventListener('close',()=>{
    if (dialog.open) return;
    ++queryVersion;
    clearMaps();
    state=null;
  });
  address.addEventListener('input',()=>{
    if (!active() || !state.point) return;
    state.point=null;
    fields();
  });
  return {open,save,problem,inspect,retry,fallback,lookup,restoreSharedFields,publish,linkPlace,
    clear(){resetPlace();fields();lookup();},
    query(){
      if (state.point || state.place) {
        state.point=state.place=null;
        address.value='';
        fields();
      } else timing();
      lookup();
    }};
};
