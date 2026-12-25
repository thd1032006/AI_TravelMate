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
        if (error.status === 429 && Number.isFinite(error.details?.retryAfterSeconds) && error.details.retryAfterSeconds > 0) {
          res.set('Retry-After', String(Math.ceil(error.details.retryAfterSeconds)));
        }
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
  const body = req.body || {};
  const role = body.role === 'planner' || body.surface === 'planner_inline'
    ? 'planner'
    : (body.role === 'assistant' || body.surface === 'floating' ? 'assistant' : 'legacy_api');

  // Strict role isolation: floating Travel Trip assistant NEVER reads ownedTrip or planner draft.
  let ownedTrip = null;
  let effectiveTrip = null;
  if (role !== 'assistant') {
    const tripId = body.context?.tripId ?? body.tripContext?.tripId;
    ownedTrip = await getOwnedTrip(tripId, req.user);
    // Keep ownership checks on ownedTrip while reading the user's latest live in-editor itinerary (including manual edits).
    effectiveTrip = ownedTrip && Array.isArray(body.draft?.days) && body.draft.days.length
      ? { ...ownedTrip, ...body.draft, id: ownedTrip.id, version: ownedTrip.version, daysVersion: ownedTrip.daysVersion }
      : ownedTrip;
  }

  const sanitizedBody = role === 'assistant'
    ? {
        message: body.message,
        role: 'assistant',
        surface: 'floating',
        history: body.history,
        context: body.context && typeof body.context === 'object'
          ? { ...body.context, tripId: undefined }
          : {},
        requestId: body.requestId,
      }
    : {
        ...body,
        role,
        ...(role === 'planner' ? { surface: 'planner_inline' } : {}),
      };

  const data = await assistant.chat(sanitizedBody, effectiveTrip);
  if (role==='planner' && body.draft?.manualSchedule && data.draft?.days?.length) {
    const {resolvePlannerDraft} = require('./places.db');
    data.draft = await resolvePlannerDraft(getDb(),data.draft,body.draft);
  }
  try {
    await getDb().run('INSERT INTO ai_chat_logs (user_id, session_id, message, reply, trip_id) VALUES (?, ?, ?, ?, ?)', req.user?.id || null, req.sessionId || null, String(body.message || '').trim(), data.reply, role === 'assistant' ? null : (ownedTrip?.id || null));
  } catch (error) {
    console.warn('Không lưu được nhật ký trợ lý Travel Trip:', error.code || error.name);
  }
  return { ...data, role, timestamp: new Date().toISOString() };
});

const generate = withAiRequest('generate', async req => {
  const input = req.body || {};
  const owned = await getOwnedTrip(req.params.id || input.tripId, req.user);
  return planner.generate({ ...owned, ...input });
});

const revise = withAiRequest('revise', async req => {
  const input = req.body || {};
  const owned = await getOwnedTrip(req.params.id || input.tripId, req.user);
  return planner.revise(input, owned || input.draft, owned?.daysVersion);
});

module.exports = { chat, generate, revise };
