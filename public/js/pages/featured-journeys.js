// Selected journeys, not a popularity ranking. Only show active catalogue entries.
(async () => {
  const rail = document.getElementById('featured-journeys');
  const picks = [
    ['Tuyên Quang', 'Hà Giang', 'Cao nguyên đá Đồng Văn'],
    ['Lào Cai', 'Sa Pa', 'Ruộng bậc thang giữa mây ngàn'],
    ['Quảng Ninh', 'Vịnh Hạ Long', 'Miền đảo đá trên vịnh']
  ];
  try {
    const catalogue = await API.destinations.list({view:'names'});
    for (const [province, label, subtitle] of picks) {
      const item = catalogue.find(d => d.name === province && d.is_active !== 0);
      if (!item) continue;
      const link = document.createElement('a');
      link.href = '/destination-detail.html?id=' + encodeURIComponent(item.id);
      link.className = 'scenic-link';
      const cover = document.createElement('img');
      cover.src = window.journeyCover(label, item.imageUrl);
      cover.srcset = cover.src.replace('.webp','-sm.webp') + ' 840w, ' + cover.src + ' 1672w';
      cover.sizes = '(max-width:760px) 100vw, 38vw';
      cover.width = 650;
      cover.height = 880;
      cover.alt = '';
      const caption = document.createElement('div');
      caption.className = 'scenic-label';
      const h = document.createElement('h2');
      h.textContent = label;
      const text = document.createElement('em');
      text.textContent = subtitle;
      const hint = document.createElement('span');
      hint.className = 'btn btn-primary';
      hint.textContent = 'Khám phá ' + province;
      caption.append(h, text, hint);
      link.append(cover, caption);
      rail.append(link);
    }
    if (!rail.childElementCount) rail.textContent = 'Chưa có gợi ý nổi bật.';
  } catch {
    rail.textContent = 'Chưa tải được các điểm nổi bật. Bạn có thể tìm theo sở thích bên dưới.';
  }
})();
