'use strict';

// Entirely synthetic. These records are injected by tests only.
const evidence = {status:'verified',source:'https://example.test/review',checkedAt:'2026-01-12',version:1};
const gate = {...evidence,id:'gate1',placeId:'fixture:lan',pin:[18.8178,105.7244],
  name:'Cổng thử nghiệm',type:'gate',point:[18.817,105.721],modes:['car'],directions:['in','out']};
const pier = {...evidence,id:'pier1',placeId:'fixture:ngu',pin:[18.8031,105.7717],
  name:'Bến thử nghiệm',type:'pier',point:[18.77,105.749],modes:['car','foot'],directions:['in','out'],line:'F1'};
const island = {...evidence,id:'pier2',placeId:pier.placeId,line:'F1',type:'pier',name:'Bến đảo thử nghiệm',
  point:[18.802,105.77],pin:pier.pin,modes:['foot'],directions:['in','out'],island:true};
const crossing = {...evidence,line:'F1',placeId:pier.placeId,from:pier.id,to:island.id,
  vehicles:[],geometry:{...evidence,license:'CC0',path:[pier.point,[18.789,105.76],island.point],distance:4300,duration:800}};
const plan = [{id:'day',day:3,activities:[
  {id:'a',title:'Biển Cửa Lò',lat:18.81667,lng:105.71667},
  {id:'b',title:'Đảo Lan Châu',lat:gate.pin[0],lng:gate.pin[1],placeId:gate.placeId},
  {id:'c',title:'VinWonders Cửa Hội',lat:18.7658,lng:105.7478},
  {id:'d',title:'Đảo Ngư',lat:pier.pin[0],lng:pier.pin[1],placeId:pier.placeId,ferry_required:1}
]}];
module.exports = {gate,pier,island,crossing,plan};
