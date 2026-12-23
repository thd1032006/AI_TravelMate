// Start only the selected responsive image while the rest of the page parses.
(() => {
  const scenes = [
    ['ha-giang','Đi chậm','miền Bắc.','Hà Giang',76,'Hà Giang 4 ngày, 2 người, 6 triệu','Hà Giang'],
    ['sa-pa','Men theo','mùa lúa.','Sa Pa',77,'Sa Pa 3 ngày, ở homestay','Lào Cai'],
    ['ninh-binh','Xuôi dòng','non nước.','Ninh Bình',56,'Ninh Bình cuối tuần, đi thuyền','Ninh Bình'],
    ['ha-long','Giữa ngàn','đảo đá.','Vịnh Hạ Long',36,'Hạ Long 2 ngày cùng gia đình','Quảng Ninh'],
    ['hoi-an','Hẹn nhau','phố cổ.','Hội An',55,'Hội An 3 ngày, thích ẩm thực','Đà Nẵng',1280],
    ['da-lat','Đón sớm','trên đồi.','Đà Lạt',40,'Đà Lạt 4 ngày, thích săn mây','Lâm Đồng'],
    ['phu-quoc','Theo nắng','ra khơi.','Phú Quốc',45,'Phú Quốc 3 ngày, nghỉ dưỡng','An Giang'],
    ['ha-noi','Phố lên','đèn chiều.','Hà Nội',65,'Hà Nội 2 ngày, thử món phố cổ','Hà Nội'],
    ['hai-phong','Qua cầu','về cảng.','Hải Phòng',65,'Hải Phòng cuối tuần, đi tàu hỏa','Hải Phòng'],
    ['phu-ninh','Lặng yên','bên hồ.','Hồ Phú Ninh',56,'Hồ Phú Ninh 2 ngày, thích chèo thuyền','Đà Nẵng'],
    ['ky-xuan','Ghé làng','ven biển.','Biển Kỳ Xuân',48,'Biển Kỳ Xuân, Hà Tĩnh 2 ngày','Hà Tĩnh',1500],
    ['hue','Dọc bờ','sông Hương.','Huế',68,'Huế 3 ngày, thăm Đại Nội','Huế'],
    ['hai-van','Theo mây','qua đèo.','Đèo Hải Vân',60,'Đèo Hải Vân từ Huế trong ngày','Huế']
  ].map(([id,lead,italic,name,focus,example,query,width=1672])=>{
    const path='/images/2027/'+id;
    return {id,lead,italic,name,focus,example,href:'/explore.html?q='+encodeURIComponent(query),
      src:path+'.webp',srcset:path+'-sm.webp 840w, '+path+'.webp '+width+'w'};
  });
  function shuffle(previous) {
    const order=scenes.slice();
    for (let i=order.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    if (order.length>1 && order[0].id===previous) {
      const j=1+Math.floor(Math.random()*(order.length-1));
      [order[0],order[j]]=[order[j],order[0]];
    }
    return order;
  }
  function image(scene,priority) {
    const img=new Image();
    img.className='landscape';
    img.alt='';
    img.dataset.id=scene.id;
    img.style.objectPosition=scene.focus+'% center';
    img.fetchPriority=priority;
    img.sizes='100vw';
    img.srcset=scene.srcset;
    img.src=scene.src;
    return img;
  }
  const key='traveltrip:first-scene';
  let previous;
  try { previous=sessionStorage.getItem(key); } catch {}
  const order=shuffle(previous);
  window.TravelScenes={scenes,shuffle,order,key,image,first:image(order[0],'high')};
})();
