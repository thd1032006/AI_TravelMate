'use strict';
const S = require('../../public/js/manual-schedule');
const {invalid,tripDays,readJson} = require('./trip-planner.db');
const {resolveAdminUnit} = require('../../database/vietnam-admin-2025');
const {VIETNAM_AIRPORTS_22} = require('../../backend/services/airports.service');
const {getDb} = require('../../database/db');
const {searchPublishedPlaces} = require('../routes/places.db');
const {routePair} = require('./manual-routing');

function isManual(settings,trip) {
  return settings.manualSchedule || readJson(trip.days,[]).some(d=>d.activities?.some(a=>a.manualActivity));
}

async function validateSchedule(trip, settings, input, updating=false) {
  const mode = settings.intraCityTransportMode;
  const validProvince = name => typeof name === 'string' && resolveAdminUnit(name)?.unit;
  if (!validProvince(trip.starting_location)) invalid('startingLocation','Chọn nơi xuất phát.');
  if (!settings.destinations?.length || settings.destinations.some(d=>!validProvince(d.name)))
    invalid('destinations','Chọn điểm đến hợp lệ.');
  if (!S.modes.includes(mode)) invalid('intraCityTransportMode','Chọn phương tiện nội tỉnh.');
  if (settings.flexible !== true && (!trip.start_date || !trip.end_date ||
      !updating && (!input.startDate || !input.endDate))) invalid('startDate','Chọn ngày đi và ngày về.');
  if (settings.flexible && !updating && !input.duration) invalid('duration','Nhập số ngày.');
  settings.endingLocation = settings.returnToOrigin ? trip.starting_location : settings.destinations.at(-1).name;
  const provinces = new Set([trip.starting_location,...settings.destinations.map(d=>d.name)]
    .map(name=>validProvince(name).destinationId));
  const days = tripDays(trip);
  for (const day of days) {
    const prefix = 'Ngày '+day.day+' · ';
    for (const [i,b] of day.activities.entries()) {
      const error = S.activityError(b);
      if (error) invalid('activities',prefix+b.title+' · '+error);
      if (!b.isIntercityTransit) {
        if (b.placeId && b.place_id && b.placeId!==b.place_id)
          invalid('activities', prefix+'Mã địa điểm không khớp.');
        if (!provinces.has(validProvince(b.destination_name)?.destinationId))
          invalid('activities',prefix+'Hãy thêm tỉnh/thành của '+b.title+' vào hành trình.');
        if (b.placeId) {
          const {data:[place]} = await searchPublishedPlaces(getDb(),{
            destination:b.destination_name,activityType:b.type,scope:'day',scopeMode:'all',exactId:b.placeId,
            allowPendingForUserId:trip.user_id
          });
          if (!place || (S.point(place) && S.meters(S.point(place),S.point(b))>1))
            invalid('activities',prefix+'Kiểm tra lại địa điểm và ghim của '+b.title+'.');
          b.locationStatus='verified';
          delete b.coord_status;
          delete b.coordStatus;
          b.ferryRequired=!!place.ferryRequired;
          b.accessUnknown=!!place.accessUnknown;
        } else {
          if (b.type==='sightseeing' && !b.aiSuggested)
            invalid('activities',prefix+'Lưu điểm tham quan mới vào danh mục trước.');
          if (b.place_id || b.accessChoice || b.ferryRequired || b.accessUnknown)
            invalid('activities',prefix+'Kiểm tra lại vị trí của '+b.title+'.');
          delete b.ferryRequired;
          delete b.accessUnknown;
        }
      }
      if (b.isIntercityTransit && b.transportMode==='plane' && (!b.aiSuggested || b.departureTerminal || b.arrivalTerminal)) {
        for (const end of [b.departureTerminal,b.arrivalTerminal]) {
          if (!S.point(end) || !VIETNAM_AIRPORTS_22.some(p=>p.iata===end.iata && !S.meters(S.point(p),S.point(end))))
            invalid('activities',prefix+'Chọn đúng hai sân bay.');
        }
      }
      b.manualActivity=true;
      b.time=b.start_time+' – '+b.end_time;
      if (b.isIntercityTransit) {
        b.distanceMeters=S.point(b.departureTerminal) && S.point(b.arrivalTerminal)
          ? S.meters(S.point(b.departureTerminal),S.point(b.arrivalTerminal)) : null;
        b.transport=S.intercity[b.transportMode];
      }
      delete b.incomingRoute;
      if (i===0) {
        delete b.transfer;
        continue;
      }
      const a = day.activities[i-1];
      const pair = S.pair(a,b,mode);
      const {from,to}=pair;
      const result = pair.missing ? null : await routePair(
        a.isIntercityTransit ? {lat:from.lat,lng:from.lng} : from,
        b.isIntercityTransit ? {lat:to.lat,lng:to.lng} : to, mode);
      const state = S.evaluate(a,b,mode,result);
      if (state.error) invalid('activities',prefix+b.title+' · '+state.error);
      if (!state.manual) delete b.transfer;
      b.incomingRoute={mode,minutes:state.minutes,earliest:state.earliest,manual:!!state.manual,
        ...(state.scheduled ? {scheduled:true} : state.manual ? {} : {distance:result.distance})};
    }
  }
  trip.days=JSON.stringify(days);
}

module.exports = {isManual,validateSchedule};
