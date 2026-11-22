'use strict';

const { createHash } = require('node:crypto');
const { getDb } = require('../../database/db');
const { TravelAiError } = require('../../backend/services/gemini.service');
const { cleanedText, toList } = require('../../backend/services/itinerary.service');

function readJson(text, fallback) {
  try { return JSON.parse(text) ?? fallback; } catch { return fallback; }
}

function snapshot(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function plannerSettings(input) {
  const source = { ...input.settings, ...input };
  const settings = {};
  if (source.budget != null && Number.isSafeInteger(Number(source.budget)) && Number(source.budget) >= 0) settings.budget = Number(source.budget);
  if (['total', 'per_person'].includes(source.budgetUnit)) settings.budgetUnit = source.budgetUnit;
  for (const key of ['mustVisit', 'avoid', 'assumptions', 'budgetSuggestions']) {
    if (source[key] != null) settings[key] = toList(source[key]);
  }
  if (source.transport != null) settings.transport = cleanedText(source.transport, 120);
  if (source.placeId != null) settings.placeId = cleanedText(source.placeId, 100);
  return settings;
}

function getStoredSettings(tripId, db = getDb()) {
  const row = db.prepare('SELECT settings FROM trip_planner_settings WHERE trip_id = ?').get(tripId);
  return readJson(row?.settings, {});
}

function saveSettings(tripId, patch, db = getDb()) {
  if (!Object.keys(patch).length) return;
  const settings = { ...getStoredSettings(tripId, db), ...patch };
  db.prepare(`
    INSERT INTO trip_planner_settings (trip_id, settings) VALUES (?, ?)
    ON CONFLICT(trip_id) DO UPDATE SET settings = excluded.settings
  `).run(tripId, JSON.stringify(settings));
}

function getOwnedTrip(tripId, user) {
  if (tripId == null || tripId === '') return null;
  const id = Number(tripId);
  if (!Number.isSafeInteger(id) || id < 1) throw new TravelAiError('TRIP_ID', 400, 'Mã chuyến đi không hợp lệ.');
  if (!user) throw new TravelAiError('SIGN_IN_REQUIRED', 401, 'Vui lòng đăng nhập để mở chuyến đi này.');
  const db = getDb();
  const trip = db.prepare('SELECT * FROM trips WHERE id = ? AND user_id = ?').get(id, user.id);
  if (!trip) throw new TravelAiError('TRIP_NOT_FOUND', 404, 'Không tìm thấy chuyến đi.');
  const days = readJson(trip.days, []);
  return {
    ...getStoredSettings(trip.id, db),
    id: trip.id,
    title: trip.title,
    destination: trip.destination,
    destinationId: trip.destination_id,
    startingLocation: trip.starting_location,
    startDate: trip.start_date,
    endDate: trip.end_date,
    duration: trip.duration,
    totalBudget: trip.total_budget,
    participants: trip.participants,
    travelStyle: trip.travel_style,
    travelPace: trip.travel_pace,
    interests: readJson(trip.interests, []),
    notes: trip.notes,
    days,
    daysVersion: snapshot(days),
  };
}

module.exports = { getOwnedTrip, plannerSettings, getStoredSettings, saveSettings, readJson, snapshot };
