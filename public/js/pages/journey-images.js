// Illustrations only. Keep the catalogue's URLs for galleries and editable media.
window.journeyCover = function journeyCover(destination, fallback) {
  const key = String(destination || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/đ/g, 'd').replace(/^(tinh |thanh pho |tp[. ]+)/, '').trim();
  const scenes = {
    'ha giang': 'ha-giang', 'tuyen quang': 'ha-giang', 'sa pa': 'sa-pa', sapa: 'sa-pa',
    'lao cai': 'sa-pa', 'ninh binh': 'ninh-binh', 'quang ninh': 'ha-long', 'ha long': 'ha-long',
    'vinh ha long': 'ha-long', 'hoi an': 'hoi-an', 'da nang': 'hoi-an', 'da lat': 'da-lat',
    'lam dong': 'da-lat', 'phu quoc': 'phu-quoc', 'an giang': 'phu-quoc'
  };
  const scene = Object.hasOwn(scenes, key) && scenes[key];
  return scene ? '/images/2027/' + scene + '.webp' : fallback;
};
