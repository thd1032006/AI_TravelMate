'use strict';
const { ADMIN_UNITS_34, stripAdminPrefix, getUnitByDestinationId, resolveAdminUnit } = require('../../database/vietnam-admin-2025');

const byName = new Map();
for (const unit of ADMIN_UNITS_34) {
  const names = [unit.name, unit.officialName, ...unit.aliases,
    ...unit.formerUnits.flatMap(f => [f.name, f.officialName, ...f.aliases])];
  for (const name of names) {
    const key = stripAdminPrefix(name);
    if (!key) continue;
    if (!byName.has(key)) byName.set(key, new Set());
    byName.get(key).add(unit);
  }
}

function list(raw) {
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function candidates(name) {
  const key = stripAdminPrefix(name || '');
  const matches = byName.get(key);
  if (matches) return [...matches];
  // Look up exact catalogue abbreviations as well, never comma-separated fragments.
  const unit = key && !/^\d+$/.test(key) && resolveAdminUnit(key)?.unit;
  return unit ? [unit] : [];
}

function province(name, id) {
  const matches = candidates(name);
  if (id != null && id !== '') {
    const unit = getUnitByDestinationId(Number(id));
    return unit && (!name || matches.includes(unit)) ? unit : null;
  }
  return matches.length === 1 ? matches[0] : null;
}

// Only the saved destination picker is evidence of intermediate stops.
// A legacy single destination is accepted only as a whole, never as a route.
function tripProvinces(trip, settings = {}) {
  const explicit = Array.isArray(settings.destinations) && settings.destinations.length;
  const stops = explicit ? settings.destinations : [{ name: trip.destination, id: trip.destination_id }];
  let needsConfirmation = false;
  const units = new Set();
  const choices = new Set();
  for (const stop of stops) {
    const name = typeof stop === 'string' ? stop : stop?.name;
    const id = stop?.id ?? stop?.destinationId;
    const unit = province(name, id);
    if (explicit && stop === stops[0] && !id && trip.destination_id &&
        unit && unit.destinationId !== Number(trip.destination_id)) needsConfirmation = true;
    if (!unit || (stop?.adminCode && String(stop.adminCode).padStart(2,'0') !== unit.adminCode) ||
        list(stop?.formerCodes).some(code => !unit.formerUnits.some(f => f.oldCode === String(code).padStart(2,'0')))) {
      needsConfirmation = true;
      if (!id) for (const option of candidates(name)) choices.add(option);
      continue;
    }
    if (!explicit && province(trip.starting_location) === unit) {
      choices.add(unit);
      needsConfirmation = true;
      continue;
    }
    units.add(unit);
    choices.add(unit);
  }
  const serialize = set => [...set].map(({destinationId:id, name}) => ({id, name}));
  return { destinations: serialize(units), choices: serialize(choices), needsConfirmation: needsConfirmation || !units.size };
}

function confirmedProvinces(trip, settings, confirmation) {
  const result = tripProvinces(trip, settings);
  if (!result.needsConfirmation) return result.destinations;
  const chosen = result.choices.find(item => item.id === confirmation);
  if (!chosen) throw Object.assign(new Error('Hãy xác nhận điểm đến hợp lệ hoặc cập nhật điểm đến trong lịch trình.'), {reviewStatus:400});
  return [...new Map([...result.destinations, chosen].map(d => [d.id, d])).values()];
}

module.exports = { list, province, tripProvinces, confirmedProvinces };
