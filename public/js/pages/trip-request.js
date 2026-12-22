// Extract only explicit values. The user can correct them before the full request reaches AI.
window.tripRequest = function tripRequest(text) {
  const normal = window.VietnamAdmin2025.normalizeText;
  const words = ' ' + normal(text) + ' ';
  const units = window.VietnamAdmin2025.UNITS;
  const hits = [];
  for (const unit of units) {
    const names = new Set([unit.name, ...unit.former.map(f => f.name), ...unit.aliases].map(normal));
    for (const name of names) {
      if (name.length < 3) continue;
      const index = words.indexOf(' ' + name + ' ');
      if (index < 0) continue;
      const old = unit.former.find(f => normal(f.name) === name && f.name !== unit.name);
      const from = /\b(?:tu|xuat phat o|khoi hanh o)$/.test(words.slice(0,index));
      hits.push({ index, unit, old, from, name });
    }
  }
  hits.sort((a,b) => a.index - b.index || b.name.length - a.name.length);
  const values = {};
  const origin = hits.find(hit => hit.from);
  if (origin) values.startingLocation = origin.unit.name;
  const end = hits.find(hit => !hit.from && (!origin || hit.unit !== origin.unit));
  if (end) {
    values.destinations = [{
      name: end.unit.name,
      scopeMode: end.old ? 'subset' : 'all',
      formerCodes: end.old ? [end.old.code] : []
    }];
  }
  const people = Number(words.match(/\b(\d+)\s*(?:nguoi|khach|ban)\b/)?.[1]);
  if (people > 0 && people <= 100) values.participants = people;
  const days = Number(words.match(/\b(\d+)\s*ngay\b/)?.[1]);
  if (days > 0 && days <= 365) Object.assign(values, { flexible:true, duration:days, flexCount:days });
  const amount = text.toLowerCase().match(/(\d+(?:[,.]\d{1,2})?)\s*(triệu|trieu|tr|nghìn|nghin|k)(?!\p{L})/u);
  if (amount) {
    const vnd = Math.round(Number(amount[1].replace(',', '.')) * (amount[2].startsWith('tr') ? 1e6 : 1e3));
    if (vnd <= 1e12) values.totalBudget = vnd;
  }
  return values;
};
