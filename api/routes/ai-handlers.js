'use strict';

const { createHash } = require('node:crypto');
const { requireAuth } = require('../../backend/middleware/auth.middleware');
const { createTravelAssistant } = require('../../backend/services/travel-assistant.service');
const { createItineraryService } = require('../../backend/services/itinerary.service');
const { TravelAiError } = require('../../backend/services/gemini.service');
const { getOwnedTrip } = require('../services/trip-planner.db');
const { getDb } = require('../../database/db');

const assistant = createTravelAssistant();
const planner = createItineraryService();
const requestLimits = new Map();
const proposals = new Map();
const WINDOW_MS = 60000;
const PROPOSAL_TTL_MS = 10 * WINDOW_MS;
const MAX_PROPOSALS = 150;

function existingProposal(req, identity, operation, now) {
  const { requestId, ...input } = req.body || {};
  if (requestId == null) return null;
  if (typeof requestId !== 'string' || !/^[A-Za-z0-9_-]{16,100}$/.test(requestId)) {
    throw new TravelAiError('AI_REQUEST_ID', 400, 'Mã yêu cầu tạo lịch không hợp lệ.');
  }
  const key = `${identity}:${operation}:${req.params.id || ''}:${requestId}`;
  const fingerprint = createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const cached = proposals.get(key);
  if (cached && (cached.pending || cached.until > now)) {
    if (cached.fingerprint !== fingerprint) {
      throw new TravelAiError('AI_REQUEST_CONFLICT', 409, 'Mã yêu cầu đã dùng cho một nội dung khác.');
    }
    return { cached };
  }
  if (cached) proposals.delete(key);
  return { key, fingerprint };
}

function rememberProposal({ key, fingerprint }, job, now) {
  for (const [proposalKey, value] of proposals) {
    if (!value.pending && (proposals.size >= MAX_PROPOSALS || value.until <= now)) proposals.delete(proposalKey);
  }
  if (proposals.size >= MAX_PROPOSALS) return;
  const record = { fingerprint, job, pending: true, until: now + PROPOSAL_TTL_MS };
  proposals.set(key, record);
  job.then(() => {
    record.pending = false;
    record.until = Date.now() + PROPOSAL_TTL_MS;
  }, () => proposals.delete(key));
}

function withAiRequest(operation, run) {
  return [requireAuth, async (req, res) => {
    const now = Date.now();
    const identity = req.user ? `user:${req.user.id}` : `guest:${req.ip}`;
    if (requestLimits.size >= 3000) {
      for (const [key, record] of requestLimits) {
        if (record.resetAt <= now && !record.inFlight) requestLimits.delete(key);
      }
    }
    let activeRecord;
    try {
      if (JSON.stringify(req.body || {}).length > 280000) {
        throw new TravelAiError('AI_INPUT_SIZE', 413, 'Nội dung gửi đến trợ lý quá dài.');
      }
      const proposal = operation === 'revise' ? null : existingProposal(req, identity, operation, now);
      if (proposal?.cached) return res.json({ success: true, data: await proposal.cached.job });

      const previous = requestLimits.get(identity);
      const record = previous?.resetAt > now || previous?.inFlight > 0 ? previous : { total: 0, planner: 0, inFlight: 0, resetAt: now + WINDOW_MS };
      const loggedIn = Boolean(req.user);
      const isPlanner = operation !== 'chat';
      if ((!previous && requestLimits.size >= 3000) || record.total >= (loggedIn ? 20 : 12) ||
          (isPlanner && record.planner >= (loggedIn ? 8 : 5)) || record.inFlight >= 2) {
        const retryAfter = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
        res.set('Retry-After', String(retryAfter));
        return res.status(429).json({ success: false, code: 'AI_RATE_LIMIT', error: 'Bạn đã gửi nhiều yêu cầu liên tiếp. Vui lòng đợi rồi thử lại.', retryAfter });
      }
      requestLimits.set(identity, record);
      activeRecord = record;
      record.total++;
      if (isPlanner) record.planner++;
      record.inFlight++;

      const job = run(req);
      if (proposal) rememberProposal(proposal, job, now);
      return res.json({ success: true, data: await job });
    } catch (error) {
      if (error instanceof TravelAiError) {
        return res.status(error.status).json({ success: false, code: error.code, error: error.message, ...(error.details ? { details: error.details } : {}) });
      }
      console.error('Không xử lý được yêu cầu Travel Trip AI:', error?.code || error?.name || 'Error');
      return res.status(500).json({ success: false, error: 'Travel Trip chưa xử lý được yêu cầu. Vui lòng thử lại.' });
    } finally {
      if (activeRecord) activeRecord.inFlight--;
    }
  }];
}

const chat = withAiRequest('chat', async req => {
  const tripId = req.body?.context?.tripId ?? req.body?.tripContext?.tripId;
  const ownedTrip = getOwnedTrip(tripId, req.user);
  // If client edited a saved trip locally and sent current draft alongside tripId, keep owner checks
  // on ownedTrip while allowing chat to see the user's latest in-editor days if they match ownership!
  const effectiveTrip = ownedTrip && Array.isArray(req.body?.draft?.days) && req.body.draft.days.length
    ? { ...ownedTrip, ...req.body.draft, id: ownedTrip.id, version: ownedTrip.version, daysVersion: ownedTrip.daysVersion }
    : ownedTrip;
  const data = await assistant.chat(req.body || {}, effectiveTrip);
  try {
    getDb().prepare('INSERT INTO ai_chat_logs (user_id, session_id, message, reply, trip_id) VALUES (?, ?, ?, ?, ?)')
      .run(req.user?.id || null, req.sessionId || null, req.body.message.trim(), data.reply, ownedTrip?.id || null);
  } catch (error) {
    console.warn('Không lưu được nhật ký trợ lý Travel Trip:', error.code || error.name);
  }
  return { ...data, timestamp: new Date().toISOString() };
});

const generate = withAiRequest('generate', async req => {
  const input = req.body || {};
  const owned = getOwnedTrip(req.params.id || input.tripId, req.user);
  return planner.generate({ ...owned, ...input });
});

const revise = withAiRequest('revise', async req => {
  const input = req.body || {};
  const owned = getOwnedTrip(req.params.id || input.tripId, req.user);
  return planner.revise(input, owned || input.draft, owned?.daysVersion);
});

module.exports = { chat, generate, revise };
