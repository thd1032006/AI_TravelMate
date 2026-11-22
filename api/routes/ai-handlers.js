'use strict';

const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { createTravelAssistant } = require('../../backend/services/travel-assistant.service');
const { createItineraryService } = require('../../backend/services/itinerary.service');
const { TravelAiError } = require('../../backend/services/gemini.service');
const { getOwnedTrip } = require('../services/trip-planner.db');
const { getDb } = require('../../database/db');

const assistant = createTravelAssistant();
const planner = createItineraryService();
const requestLimits = new Map();
const WINDOW_MS = 60000;

function withAiRequest(operation, run) {
  return [optionalAuth, async (req, res) => {
    const now = Date.now();
    const identity = req.user ? `user:${req.user.id}` : `guest:${req.ip}`;
    if (requestLimits.size >= 3000) {
      for (const [key, record] of requestLimits) {
        if (record.resetAt <= now && !record.inFlight) requestLimits.delete(key);
      }
    }
    const previous = requestLimits.get(identity);
    const record = previous?.resetAt > now || previous?.inFlight > 0 ? previous : { total: 0, planner: 0, inFlight: 0, resetAt: now + WINDOW_MS };
    const loggedIn = Boolean(req.user);
    if ((!previous && requestLimits.size >= 3000) || record.total >= (loggedIn ? 20 : 12) ||
      (operation === 'planner' && record.planner >= (loggedIn ? 8 : 5)) || record.inFlight >= 2) {
      const retryAfter = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({ success: false, code: 'AI_RATE_LIMIT', error: 'Bạn đã gửi nhiều yêu cầu liên tiếp. Vui lòng đợi rồi thử lại.', retryAfter });
    }
    requestLimits.set(identity, record);
    record.total++;
    if (operation === 'planner') record.planner++;
    record.inFlight++;

    try {
      if (JSON.stringify(req.body || {}).length > 280000) {
        throw new TravelAiError('AI_INPUT_SIZE', 413, 'Nội dung gửi đến trợ lý quá dài.');
      }
      const data = await run(req);
      return res.json({ success: true, data });
    } catch (error) {
      if (error instanceof TravelAiError) {
        return res.status(error.status).json({ success: false, code: error.code, error: error.message, ...(error.details ? { details: error.details } : {}) });
      }
      console.error('Không xử lý được yêu cầu Travel Trip AI:', error?.code || error?.name || 'Error');
      return res.status(500).json({ success: false, error: 'Travel Trip chưa xử lý được yêu cầu. Vui lòng thử lại.' });
    } finally {
      record.inFlight--;
    }
  }];
}

const chat = withAiRequest('chat', async req => {
  const tripId = req.body?.context?.tripId ?? req.body?.tripContext?.tripId;
  const ownedTrip = getOwnedTrip(tripId, req.user);
  const data = await assistant.chat(req.body || {}, ownedTrip);
  try {
    getDb().prepare('INSERT INTO ai_chat_logs (user_id, session_id, message, reply, trip_id) VALUES (?, ?, ?, ?, ?)')
      .run(req.user?.id || null, req.sessionId || null, req.body.message.trim(), data.reply, ownedTrip?.id || null);
  } catch (error) {
    console.warn('Không lưu được nhật ký trợ lý Travel Trip:', error.code || error.name);
  }
  return { ...data, timestamp: new Date().toISOString() };
});

const generate = withAiRequest('planner', async req => {
  const input = req.body || {};
  const owned = getOwnedTrip(req.params.id || input.tripId, req.user);
  return planner.generate({ ...owned, ...input });
});

const revise = withAiRequest('planner', async req => {
  const input = req.body || {};
  const owned = getOwnedTrip(req.params.id || input.tripId, req.user);
  return planner.revise(input, owned || input.draft, owned?.daysVersion);
});

module.exports = { chat, generate, revise };
