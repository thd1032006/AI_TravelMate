'use strict';

const dns = require('node:dns');
try { dns.setDefaultResultOrder?.('ipv4first'); } catch { /* ignore unsupported runtime */ }

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash'];
const MAX_TRANSIENT_ROUNDS = 3;
const MODEL_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9.-]{0,100}$/;
const MAX_SHORT_TERM_COOLDOWN_MS = 15 * 60 * 1000;

class TravelAiError extends Error {
  constructor(code, status, message, details) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function invalidModelOutput() {
  return new TravelAiError('AI_INVALID_RESPONSE', 502, 'Gemini trả dữ liệu không đúng định dạng. Bạn có thể thử lại.');
}

function normalizeModelName(value, fallback = DEFAULT_MODEL) {
  const cleaned = typeof value === 'string' ? value.trim().replace(/^models\//, '') : '';
  return cleaned || fallback;
}

function resolveChatModel(env = process.env) {
  return normalizeModelName(env?.GEMINI_MODEL, DEFAULT_MODEL);
}

function resolvePlannerModel(env = process.env) {
  const chatModel = resolveChatModel(env);
  return normalizeModelName(env?.GEMINI_PLANNER_MODEL, chatModel);
}

function resolvePlannerFallbackModels(env = process.env) {
  const raw = typeof env?.GEMINI_PLANNER_FALLBACK_MODELS === 'string' ? env.GEMINI_PLANNER_FALLBACK_MODELS : '';
  const primary = resolvePlannerModel(env);
  const seen = new Set([primary]);
  const list = [];
  for (const entry of raw.split(',')) {
    const cleaned = entry.trim().replace(/^models\//, '');
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    list.push(cleaned);
  }
  return list;
}

function resolvePlannerModelChain(env = process.env) {
  return [resolvePlannerModel(env), ...resolvePlannerFallbackModels(env)];
}

function sanitizeLogText(text, secret) {
  let out = String(text || '').replace(/\s+/g, ' ').trim();
  if (secret && secret.length >= 6) {
    out = out.split(secret).join('[REDACTED]');
  }
  return out.slice(0, 400);
}

function stripJsonFences(text) {
  const trimmed = String(text || '').trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1].trim() : trimmed;
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
}

function nextMidnightPacificMs(nowMs = Date.now()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const partsOf = ms => Object.fromEntries(
    fmt.formatToParts(new Date(ms))
      .filter(p => p.type !== 'literal')
      .map(p => [p.type, Number(p.value)])
  );
  const dayKeyOf = p => `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
  const cur = partsOf(nowMs);
  const currentDayKey = dayKeyOf(cur);
  const approxSecLeft = ((23 - cur.hour) * 3600) + ((59 - cur.minute) * 60) + (60 - cur.second);

  let lo = nowMs + Math.max(1000, (approxSecLeft - 4200) * 1000);
  let hi = nowMs + (approxSecLeft + 4200) * 1000;

  while (hi - nowMs < 26 * 3600 * 1000 && dayKeyOf(partsOf(hi)) === currentDayKey) {
    hi += 3600 * 1000;
  }
  while (lo > nowMs && dayKeyOf(partsOf(lo)) !== currentDayKey) {
    lo = Math.max(nowMs, lo - 3600 * 1000);
  }
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (dayKeyOf(partsOf(mid)) === currentDayKey) lo = mid;
    else hi = mid;
  }
  return Math.max(nowMs + 60_000, hi);
}

function parseRetryAfterMs(response, payload, nowMs = Date.now()) {
  const details = Array.isArray(payload?.error?.details) ? payload.error.details : [];
  for (const detail of details) {
    if (typeof detail?.retryDelay === 'string') {
      const m = /^(\d+(?:\.\d+)?)s$/i.exec(detail.retryDelay.trim());
      if (m) return Math.ceil(Number(m[1]) * 1000);
    }
  }

  const headerVal = typeof response?.headers?.get === 'function'
    ? response.headers.get('retry-after')
    : (response?.headers?.['retry-after'] ?? response?.headers?.['Retry-After'] ?? null);
  if (typeof headerVal === 'string' && headerVal.trim()) {
    const trimmed = headerVal.trim();
    if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
      return Math.ceil(Number(trimmed) * 1000);
    }
    const parsedDate = Date.parse(trimmed);
    if (Number.isFinite(parsedDate) && parsedDate > nowMs) {
      return Math.ceil(parsedDate - nowMs);
    }
  }

  const msg = String(payload?.error?.message || '');
  const msgMatch = /retry(?:\s+again)?\s+in\s+(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec|seconds?|m|min|minutes?|h|hours?)\b/i.exec(msg);
  if (msgMatch) {
    const num = Number(msgMatch[1]);
    const unit = msgMatch[2].toLowerCase();
    if (unit.startsWith('ms') || unit.startsWith('millisecond')) return Math.ceil(num);
    if (unit.startsWith('h')) return Math.ceil(num * 3600 * 1000);
    if (unit.startsWith('m')) return Math.ceil(num * 60 * 1000);
    return Math.ceil(num * 1000);
  }
  return null;
}

function classifyQuota429(response, payload, nowMs = Date.now()) {
  const details = Array.isArray(payload?.error?.details) ? payload.error.details : [];
  const violations = details.flatMap(d => (Array.isArray(d?.violations) ? d.violations : []));
  const quotaIds = violations.map(v => String(v?.quotaId || '')).filter(Boolean);
  const quotaMetrics = violations.map(v => String(v?.quotaMetric || '')).filter(Boolean);
  const descriptions = violations.map(v => String(v?.description || '')).filter(Boolean);
  const message = String(payload?.error?.message || '');
  const combined = [...quotaIds, ...quotaMetrics, ...descriptions, message].join(' ');

  const retryAfterMs = parseRetryAfterMs(response, payload, nowMs);

  const isExplicitShortTerm = quotaIds.some(id => /PerMinute|PerSecond|RPM|TPM|IPM/i.test(id)) ||
    /\b(?:per\s*minute|per\s*second|requests?\s*per\s*minute|tokens?\s*per\s*minute|rpm|tpm)\b/i.test(combined);

  const isConfirmedDaily = !isExplicitShortTerm && (
    quotaIds.some(id => /PerDay|RequestsPerDay|TokensPerDay|Daily|RPD/i.test(id)) ||
    /\b(?:per\s*day|requests?\s*per\s*day|tokens?\s*per\s*day|daily\s+(?:quota|limit|request)|quota\s+for\s+the\s+day|rpd)\b/i.test(combined)
  );

  if (isConfirmedDaily) {
    const blockedUntil = (retryAfterMs != null && retryAfterMs >= 3600_000)
      ? nowMs + retryAfterMs
      : nextMidnightPacificMs(nowMs);
    return {
      scope: 'daily',
      blockedUntil,
      waitMs: Math.max(0, blockedUntil - nowMs),
      reasonTag: 'daily_quota_exhausted',
      quotaId: quotaIds[0] || null,
    };
  }

  if (retryAfterMs != null && retryAfterMs > 0) {
    const waitMs = Math.min(Math.max(retryAfterMs, 1000), MAX_SHORT_TERM_COOLDOWN_MS);
    return {
      scope: 'short_term',
      blockedUntil: nowMs + waitMs,
      waitMs,
      reasonTag: 'short_term_rate_limit',
      quotaId: quotaIds[0] || null,
    };
  }

  if (isExplicitShortTerm) {
    const waitMs = 60_000;
    return {
      scope: 'short_term',
      blockedUntil: nowMs + waitMs,
      waitMs,
      reasonTag: 'per_minute_rate_limit',
      quotaId: quotaIds[0] || null,
    };
  }

  // Unclear/generic 429 without daily confirmation or retryDelay -> NEVER lock the model for the day.
  return {
    scope: 'unknown',
    blockedUntil: null,
    waitMs: null,
    reasonTag: 'quota_429_unclassified',
    quotaId: quotaIds[0] || null,
  };
}

function createModelCooldownStore({ now = () => Date.now() } = {}) {
  const entries = new Map();

  function getActive(modelId) {
    const key = normalizeModelName(modelId, '');
    if (!key) return null;
    const entry = entries.get(key);
    if (!entry) return null;
    const currentNow = now();
    if (currentNow >= entry.blockedUntil) {
      entries.delete(key);
      return null;
    }
    return {
      ...entry,
      remainingMs: Math.max(0, entry.blockedUntil - currentNow),
    };
  }

  function record(modelId, classification) {
    const key = normalizeModelName(modelId, '');
    if (!key || !classification?.blockedUntil) return null;
    const currentNow = now();
    if (classification.blockedUntil <= currentNow) return null;
    const entry = {
      model: key,
      scope: classification.scope,
      reasonTag: classification.reasonTag,
      quotaId: classification.quotaId || null,
      recordedAt: currentNow,
      blockedUntil: classification.blockedUntil,
    };
    entries.set(key, entry);
    return entry;
  }

  function clear(modelId) {
    if (modelId) entries.delete(normalizeModelName(modelId, ''));
    else entries.clear();
  }

  function snapshot() {
    const currentNow = now();
    const active = {};
    for (const [k, v] of entries) {
      if (currentNow >= v.blockedUntil) {
        entries.delete(k);
        continue;
      }
      active[k] = { ...v, remainingMs: Math.max(0, v.blockedUntil - currentNow) };
    }
    return active;
  }

  return { getActive, record, clear, snapshot };
}

function buildGenerationConfig(activeModel, schema, maxOutputTokens, isPlannerTask, temperature) {
  // Gemini 4 (e.g. gemini-4-hydrogen) is a thinking model whose thoughtsTokenCount counts against maxOutputTokens.
  // Reserve enough headroom so thinking tokens never truncate structured itinerary JSON.
  let effectiveMaxOutputTokens = maxOutputTokens;
  if (/^gemini-4-/.test(activeModel) && Number.isFinite(maxOutputTokens)) {
    effectiveMaxOutputTokens = Math.min(32768, Math.max(maxOutputTokens, Math.round(maxOutputTokens * 2.5), 16384));
  } else if (isPlannerTask && /^gemini-3\.8-/.test(activeModel) && Number.isFinite(maxOutputTokens)) {
    effectiveMaxOutputTokens = Math.min(24576, Math.max(maxOutputTokens, 8192));
  }

  const generationConfig = {
    responseMimeType: 'application/json',
    responseJsonSchema: schema,
    maxOutputTokens: effectiveMaxOutputTokens,
    ...(typeof temperature === 'number' && Number.isFinite(temperature) ? { temperature } : {}),
  };
  if (/^gemini-2\.5-/.test(activeModel)) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  } else if (/^gemini-4-/.test(activeModel)) {
    generationConfig.thinkingConfig = { thinkingBudget: 2048 };
  }
  return generationConfig;
}

function createGeminiProvider({
  apiKey,
  model = DEFAULT_MODEL,
  fallbackModels = FALLBACK_MODELS,
  fetcher = globalThis.fetch,
  timeoutMs = 75000,
  now = () => Date.now(),
  cooldownStore,
} = {}) {
  const cooldowns = cooldownStore || createModelCooldownStore({ now });

  const getKey = typeof apiKey === 'function'
    ? () => String(apiKey() || '').trim()
    : () => String(apiKey || '').trim();

  const resolveDefaultModel = typeof model === 'function'
    ? () => normalizeModelName(model(), DEFAULT_MODEL)
    : () => normalizeModelName(model, DEFAULT_MODEL);

  function resolveRequestModel(requestModel) {
    const raw = requestModel != null && String(requestModel).trim() !== ''
      ? String(requestModel).trim().replace(/^models\//, '')
      : resolveDefaultModel();
    return raw;
  }

  function assertConfigured(requestModel) {
    const key = getKey();
    const modelId = resolveRequestModel(requestModel);
    if (!key) throw new TravelAiError('AI_NOT_CONFIGURED', 503, 'Trợ lý AI chưa được cấu hình khóa Gemini.');
    if (!MODEL_NAME_PATTERN.test(modelId)) {
      throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Tên mô hình Gemini đang cấu hình không hợp lệ.');
    }
    return { key, modelId };
  }

  async function generatePlannerJson({
    key,
    requestedModel,
    requestFallbackModels,
    system,
    input,
    schema,
    maxOutputTokens,
    temperature,
    task,
    effectiveTimeoutMs,
  }) {
    const startedAt = now();
    const deadline = Date.now() + effectiveTimeoutMs;

    // Build deduplicated ordered chain: [primaryPlannerModel, ...fallbackModels]
    const seen = new Set([requestedModel]);
    const fullChain = [requestedModel];
    for (const candidate of (Array.isArray(requestFallbackModels) ? requestFallbackModels : [])) {
      const cleaned = normalizeModelName(candidate, '');
      if (!cleaned || seen.has(cleaned)) continue;
      if (!MODEL_NAME_PATTERN.test(cleaned)) {
        throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Tên mô hình Gemini dự phòng đang cấu hình không hợp lệ.');
      }
      seen.add(cleaned);
      fullChain.push(cleaned);
    }

    // Filter out models currently in active cooldown (confirmed daily quota or active Google retryDelay)
    const skippedModels = [];
    const activeCandidates = [];
    for (const candidate of fullChain) {
      const activeCooldown = cooldowns.getActive(candidate);
      if (activeCooldown) {
        skippedModels.push({
          model: candidate,
          scope: activeCooldown.scope,
          reasonTag: activeCooldown.reasonTag,
          remainingMs: activeCooldown.remainingMs,
          blockedUntil: new Date(activeCooldown.blockedUntil).toISOString(),
        });
      } else {
        activeCandidates.push(candidate);
      }
    }

    if (skippedModels.length) {
      const skipText = skippedModels
        .map(s => `${s.model}(${s.scope}, còn ${Math.ceil(s.remainingMs / 1000)}s)`)
        .join(', ');
      console.info(`[Gemini] PLANNER_SKIP task=${task} skipped=${skipText}`);
    }

    // If every configured model was only temporarily marked with transient_503 (not 429 quota),
    // allow the fastest fallback model to try rather than falsely reporting 429 quota exhaustion.
    if (!activeCandidates.length && skippedModels.length && skippedModels.every(s => s.scope === 'transient_503')) {
      const recoveryModel = fullChain[fullChain.length - 1];
      cooldowns.clear(recoveryModel);
      activeCandidates.push(recoveryModel);
    }

    if (!activeCandidates.length) {
      const minRemainingMs = Math.min(...skippedModels.map(s => s.remainingMs));
      const retryAfterSeconds = Math.max(1, Math.ceil(minRemainingMs / 1000));
      console.error(
        `[Gemini] PLANNER_EXHAUSTED task=${task} tried=none skipped=${skippedModels.map(s => s.model).join(',')} retryAfterSec=${retryAfterSeconds}`
      );
      throw new TravelAiError(
        'AI_QUOTA',
        429,
        'Tất cả mô hình lập lịch AI hiện đang hết lượt sử dụng. Thông tin bạn nhập vẫn được giữ nguyên — bạn có thể thử lại sau.',
        {
          task,
          requestedModel,
          model: requestedModel,
          attemptedModels: [],
          skippedModels,
          transitions: [],
          retryAfterSeconds,
          httpStatus: 429,
          reason: 'All configured planner models are in quota cooldown.',
        }
      );
    }

    const attemptedModels = [];
    const transitions = [];
    const minRemainingForFallbackMs = Math.min(10000, Math.max(25, Math.floor(effectiveTimeoutMs * 0.2)));

    // STRICT: Each model in the planner chain is attempted AT MOST ONCE per operation (no same-model retry).
    for (let i = 0; i < activeCandidates.length; i++) {
      const activeModel = activeCandidates[i];
      const nextModel = activeCandidates[i + 1] || null;
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 10) {
        console.error(
          `[Gemini] PLANNER_TIMEOUT task=${task} tried=${attemptedModels.join('->') || activeModel} elapsedMs=${Math.max(0, now() - startedAt)}`
        );
        throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
          task,
          requestedModel,
          model: activeModel,
          attemptedModels,
          skippedModels,
          transitions,
          reason: 'Deadline exceeded',
        });
      }

      // Cap early models to 25-30s (28s) when total budget permits so >= 25s is always reserved for fallback models.
      const remainingModelsCount = activeCandidates.length - i;
      const perAttemptMs = nextModel
        ? (remainingMs >= 38000
          ? Math.min(28000, Math.max(12000, remainingMs - 25000))
          : Math.max(15, Math.floor(remainingMs / remainingModelsCount)))
        : remainingMs;
      const attemptSignal = AbortSignal.timeout(Math.max(1, perAttemptMs));
      const generationConfig = buildGenerationConfig(activeModel, schema, maxOutputTokens, true, temperature);

      attemptedModels.push(activeModel);
      let response;
      let payload;
      try {
        response = await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          signal: attemptSignal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text: JSON.stringify(input) }] }],
            generationConfig,
          }),
        });
        payload = await response.json().catch(error => {
          if (attemptSignal.aborted) throw error;
          return null;
        });
      } catch (err) {
        if (err instanceof TravelAiError) throw err;
        const leftAfterErrMs = deadline - Date.now();
        if (attemptSignal.aborted) {
          const timeoutReason = `Timeout after ${Math.round(perAttemptMs)}ms`;
          if (nextModel && leftAfterErrMs >= minRemainingForFallbackMs) {
            transitions.push({
              from: activeModel,
              to: nextModel,
              status: 504,
              scope: 'timeout',
              reason: 'attempt_timeout',
            });
            console.warn(
              `[Gemini] PLANNER_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=504(${timeoutReason}) remainingMs=${Math.round(leftAfterErrMs)}`
            );
            continue;
          }
          console.error(
            `[Gemini] PLANNER_TIMEOUT task=${task} tried=${attemptedModels.join('->')} model=${activeModel} elapsedMs=${Math.max(0, now() - startedAt)}`
          );
          throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
            task, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, reason: timeoutReason,
          });
        }
        const netMsg = sanitizeLogText(err?.message || 'NetworkError', key);
        if (nextModel && leftAfterErrMs >= minRemainingForFallbackMs) {
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: 503,
            scope: 'network',
            reason: 'network_error',
          });
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=NETWORK(${netMsg}) remainingMs=${Math.round(leftAfterErrMs)}`
          );
          continue;
        }
        console.error(`[Gemini] NETWORK_ERROR task=${task} tried=${attemptedModels.join('->')} model=${activeModel} reason=${netMsg}`);
        throw new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.', {
          task, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, reason: netMsg,
        });
      }

      const safeMsg = sanitizeLogText(payload?.error?.message || payload?.error?.status || `HTTP ${response.status}`, key);

      // ── HTTP 429: Quota / Rate limit -> record cooldown if confirmed and switch to next model ──
      if (response.status === 429) {
        const classification = classifyQuota429(response, payload, now());
        if (classification.blockedUntil) {
          cooldowns.record(activeModel, classification);
        }
        const transition = {
          from: activeModel,
          to: nextModel,
          status: 429,
          scope: classification.scope,
          reason: classification.reasonTag,
          ...(classification.waitMs != null ? { waitSeconds: Math.ceil(classification.waitMs / 1000) } : {}),
        };
        transitions.push(transition);

        if (nextModel) {
          const cdNote = classification.waitMs != null
            ? `${classification.scope}:${Math.ceil(classification.waitMs / 1000)}s`
            : 'no_lock';
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=429(${classification.reasonTag}) cooldown=${cdNote}`
          );
          continue;
        }

        console.error(
          `[Gemini] PLANNER_EXHAUSTED task=${task} tried=${attemptedModels.join('->')} skipped=${skippedModels.map(s => s.model).join(',') || 'none'} status=429 reason=${safeMsg}`
        );
        const retryAfterSeconds = classification.waitMs != null ? Math.max(1, Math.ceil(classification.waitMs / 1000)) : undefined;
        throw new TravelAiError(
          'AI_QUOTA',
          429,
          attemptedModels.length > 1 || skippedModels.length > 0
            ? 'Tất cả mô hình lập lịch AI hiện đang hết lượt sử dụng. Thông tin bạn nhập vẫn được giữ nguyên — bạn có thể thử lại sau.'
            : 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.',
          {
            task,
            requestedModel,
            model: activeModel,
            attemptedModels,
            skippedModels,
            transitions,
            ...(retryAfterSeconds != null ? { retryAfterSeconds } : {}),
            httpStatus: 429,
            reason: safeMsg,
          }
        );
      }

      // ── Non-429 errors: NEVER switch models (especially auth/key, invalid input, 404, 5xx) ──
      if ([401, 403].includes(response.status) || payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) {
        console.error(`[Gemini] AUTH_REJECTED task=${task} tried=${attemptedModels.join('->')} model=${activeModel} status=${response.status} reason=${safeMsg}`);
        throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.', {
          task, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: response.status, reason: safeMsg,
        });
      }
      if (response.status === 404) {
        console.error(`[Gemini] MODEL_UNAVAILABLE task=${task} tried=${attemptedModels.join('->')} model=${activeModel} status=404 reason=${safeMsg}`);
        throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, `Mô hình Gemini (${activeModel}) chưa khả dụng cho dự án.`, {
          task, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: 404, reason: safeMsg,
        });
      }
      if (!response.ok) {
        const is5xx = [500, 502, 503, 504].includes(response.status);
        if (is5xx) {
          let cdNote = 'no_lock';
          if (response.status === 503 && fullChain.length > 1) {
            const waitMs = 75000;
            cooldowns.record(activeModel, {
              scope: 'transient_503',
              reasonTag: 'http_503_high_demand',
              waitMs,
              blockedUntil: now() + waitMs,
            });
            cdNote = 'transient_503:75s';
          }
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: response.status,
            scope: response.status === 503 && fullChain.length > 1 ? 'transient_503' : 'transient',
            reason: `http_${response.status}`,
          });
          if (nextModel && (deadline - Date.now()) >= minRemainingForFallbackMs) {
            console.warn(
              `[Gemini] PLANNER_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=${response.status}(${safeMsg}) cooldown=${cdNote}`
            );
            continue;
          }
        }
        console.error(
          `[Gemini] ${is5xx ? 'TRANSIENT_ERROR' : 'REQUEST_REJECTED'} task=${task} tried=${attemptedModels.join('->')} model=${activeModel} status=${response.status} reason=${safeMsg}`
        );
        throw new TravelAiError(
          'AI_UNAVAILABLE',
          503,
          is5xx ? 'Gemini đang quá tải tạm thời. Bạn có thể thử lại sau ít giây.' : 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.',
          { task, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: response.status, reason: safeMsg }
        );
      }

      const candidate = payload?.candidates?.[0];
      if (candidate?.finishReason === 'SAFETY' || payload?.promptFeedback?.blockReason) {
        console.warn(`[Gemini] BLOCKED task=${task} model=${activeModel} reason=${candidate?.finishReason || payload?.promptFeedback?.blockReason}`);
        throw new TravelAiError('AI_BLOCKED', 422, 'Gemini không thể trả lời nội dung này. Bạn có thể đổi cách hỏi.');
      }
      if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
        console.warn(`[Gemini] INVALID_FINISH task=${task} model=${activeModel} finishReason=${candidate.finishReason}`);
        if (nextModel && (deadline - Date.now()) >= minRemainingForFallbackMs) {
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: 502,
            scope: 'invalid_finish',
            reason: `finish_${candidate.finishReason}`,
          });
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=INVALID_FINISH(${candidate.finishReason})`
          );
          continue;
        }
        throw invalidModelOutput();
      }

      const output = candidate?.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
        .map(part => part.text).join('');
      try {
        const parsed = JSON.parse(stripJsonFences(output));
        if (parsed && typeof parsed === 'object') {
          Object.defineProperty(parsed, '_plannerMeta', {
            value: { finalModel: activeModel, attemptedModels: [...attemptedModels], skippedModels, transitions },
            enumerable: false,
            configurable: true,
          });
        }
        const usage = payload?.usageMetadata;
        const usageNote = usage ? ` outTokens=${usage.candidatesTokenCount ?? '?'} thoughtTokens=${usage.thoughtsTokenCount ?? 0}` : '';
        const switchSummary = transitions.length
          ? transitions.map(t => `${t.from}:${t.status}(${t.reason})->${t.to}`).join(',')
          : 'none';
        const skippedSummary = skippedModels.length
          ? skippedModels.map(s => `${s.model}(${s.scope})`).join(',')
          : 'none';
        console.info(
          `[Gemini] PLANNER_OK task=${task} tried=${attemptedModels.join('->')} skipped=${skippedSummary} switches=${switchSummary} finalModel=${activeModel} fallback=${activeModel !== requestedModel} status=200 durationMs=${Math.max(0, now() - startedAt)}${usageNote}`
        );
        return parsed;
      } catch {
        console.warn(`[Gemini] INVALID_JSON task=${task} model=${activeModel} outputLen=${output ? output.length : 0}`);
        if (nextModel && (deadline - Date.now()) >= minRemainingForFallbackMs) {
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: 502,
            scope: 'invalid_json',
            reason: 'malformed_json',
          });
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=INVALID_JSON`
          );
          continue;
        }
        throw invalidModelOutput();
      }
    }

    throw new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.');
  }

  async function generateJson({
    system,
    input,
    schema,
    maxOutputTokens,
    temperature,
    model: requestModel,
    fallbackModels: requestFallbackModels,
    task = 'default',
    allowModelFallback,
    timeoutMs: requestTimeoutMs,
  }) {
    const { key, modelId: requestedModel } = assertConfigured(requestModel);
    const effectiveTimeoutMs = Number.isFinite(requestTimeoutMs) && requestTimeoutMs > 0 ? requestTimeoutMs : timeoutMs;
    const isPlannerTask = String(task || '').startsWith('planner_');

    if (isPlannerTask) {
      return generatePlannerJson({
        key,
        requestedModel,
        requestFallbackModels,
        system,
        input,
        schema,
        maxOutputTokens,
        temperature,
        task,
        effectiveTimeoutMs,
      });
    }

    // Non-planner path (chatbox / advice / recommendations): stays on GEMINI_MODEL (chat model).
    const deadline = Date.now() + effectiveTimeoutMs;
    const startedAt = Date.now();
    const enableFallback = allowModelFallback !== undefined ? Boolean(allowModelFallback) : true;
    const candidates = enableFallback
      ? [requestedModel, ...fallbackModels.filter(m => m && m !== requestedModel)]
      : [requestedModel];
    let lastTransientError = null;
    let lastFallbackReason = '';

    for (let round = 0; round < MAX_TRANSIENT_ROUNDS; round++) {
      let sawTransient503 = false;

      for (let i = 0; i < candidates.length; i++) {
        const remainingMs = deadline - Date.now();
        if (remainingMs <= 10) {
          console.error(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} elapsedMs=${Date.now() - startedAt}`);
          throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
            task, requestedModel, reason: 'Deadline exceeded',
          });
        }

        const activeModel = candidates[i];
        const isFallbackAttempt = activeModel !== requestedModel;
        if (isFallbackAttempt) {
          console.warn(
            `[Gemini] FALLBACK_MODEL task=${task} requested=${requestedModel} -> fallback=${activeModel} round=${round + 1} reason=${lastFallbackReason || 'transient error'}`
          );
        }

        const attemptsLeft = (candidates.length - i) + (round === 0 ? 1 : 0);
        const perAttemptMs = i < candidates.length - 1
          ? Math.max(Math.min(remainingMs, 24000), Math.min(remainingMs, Math.floor(remainingMs / Math.max(1, attemptsLeft))))
          : remainingMs;
        const attemptSignal = AbortSignal.timeout(Math.max(1, perAttemptMs));
        const generationConfig = buildGenerationConfig(activeModel, schema, maxOutputTokens, false, temperature);

        let response;
        let payload;
        try {
          response = await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            signal: attemptSignal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: system }] },
              contents: [{ role: 'user', parts: [{ text: JSON.stringify(input) }] }],
              generationConfig,
            }),
          });
          payload = await response.json().catch(error => {
            if (attemptSignal.aborted) throw error;
            return null;
          });
        } catch (err) {
          if (err instanceof TravelAiError) throw err;
          if (attemptSignal.aborted) {
            const timeoutReason = `Timeout after ${Math.round(perAttemptMs)}ms`;
            lastFallbackReason = timeoutReason;
            if (Date.now() < deadline - 1500 && i < candidates.length - 1) {
              console.warn(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} model=${activeModel} -> trying fallback`);
              lastTransientError = new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
                task, requestedModel, model: activeModel, reason: timeoutReason,
              });
              continue;
            }
            console.error(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} model=${activeModel} elapsedMs=${Date.now() - startedAt}`);
            throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
              task, requestedModel, model: activeModel, reason: timeoutReason,
            });
          }
          const netMsg = sanitizeLogText(err?.message || 'NetworkError', key);
          lastFallbackReason = netMsg;
          console.error(`[Gemini] NETWORK_ERROR task=${task} requested=${requestedModel} model=${activeModel} reason=${netMsg}`);
          lastTransientError = new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.', {
            task, requestedModel, model: activeModel, reason: netMsg,
          });
          if (i < candidates.length - 1) continue;
          sawTransient503 = true;
          if (i < candidates.length - 1) {
            await wait(Math.min(350, Math.max(50, deadline - Date.now() - 1000))).catch(() => {});
            continue;
          }
          break;
        }

        const safeMsg = sanitizeLogText(payload?.error?.message || payload?.error?.status || `HTTP ${response.status}`, key);

        if (response.status === 429) {
          console.error(`[Gemini] QUOTA_EXCEEDED task=${task} requested=${requestedModel} model=${activeModel} status=429 reason=${safeMsg}`);
          throw new TravelAiError('AI_QUOTA', 429, 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.', {
            task, requestedModel, model: activeModel, httpStatus: 429, reason: safeMsg,
          });
        }
        if ([401, 403].includes(response.status) || payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) {
          console.error(`[Gemini] AUTH_REJECTED task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} reason=${safeMsg}`);
          throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.', {
            task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg,
          });
        }
        if (response.status === 404) {
          console.error(`[Gemini] MODEL_UNAVAILABLE task=${task} requested=${requestedModel} model=${activeModel} status=404 reason=${safeMsg}`);
          if (i === 0) {
            throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, `Mô hình Gemini (${activeModel}) chưa khả dụng cho dự án.`, {
              task, requestedModel, model: activeModel, httpStatus: 404, reason: safeMsg,
            });
          }
          continue;
        }
        if (!response.ok) {
          lastFallbackReason = `HTTP ${response.status}: ${safeMsg}`;
          if ([500, 502, 503, 504].includes(response.status)) {
            console.warn(`[Gemini] TRANSIENT_ERROR task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} round=${round + 1} reason=${safeMsg}`);
            sawTransient503 = true;
            lastTransientError = new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini đang quá tải tạm thời. Bạn có thể thử lại sau ít giây.', {
              task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg,
            });
            if (i < candidates.length - 1) continue;
            break;
          }
          console.error(`[Gemini] REQUEST_REJECTED task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} reason=${safeMsg}`);
          throw new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.', {
            task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg,
          });
        }

        const candidate = payload?.candidates?.[0];
        if (candidate?.finishReason === 'SAFETY' || payload?.promptFeedback?.blockReason) {
          console.warn(`[Gemini] BLOCKED task=${task} requested=${requestedModel} model=${activeModel} reason=${candidate?.finishReason || payload?.promptFeedback?.blockReason}`);
          throw new TravelAiError('AI_BLOCKED', 422, 'Gemini không thể trả lời nội dung này. Bạn có thể đổi cách hỏi.');
        }
        if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
          console.warn(`[Gemini] INVALID_FINISH task=${task} requested=${requestedModel} model=${activeModel} finishReason=${candidate.finishReason}`);
          throw invalidModelOutput();
        }

        const output = candidate?.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
          .map(part => part.text).join('');
        try {
          const parsed = JSON.parse(stripJsonFences(output));
          const usage = payload?.usageMetadata;
          const usageNote = usage ? ` outTokens=${usage.candidatesTokenCount ?? '?'} thoughtTokens=${usage.thoughtsTokenCount ?? 0}` : '';
          console.info(
            `[Gemini] OK task=${task} requested=${requestedModel} served=${activeModel} fallback=${isFallbackAttempt} status=200 durationMs=${Date.now() - startedAt}${usageNote}`
          );
          return parsed;
        } catch {
          console.warn(`[Gemini] INVALID_JSON task=${task} requested=${requestedModel} model=${activeModel} outputLen=${output.length}`);
          throw invalidModelOutput();
        }
      }

      if (!sawTransient503 || round >= MAX_TRANSIENT_ROUNDS - 1 || Date.now() >= deadline - 1200) {
        break;
      }
      try {
        const backoffMs = Math.min(1200 * (round + 1), Math.max(100, deadline - Date.now() - 800));
        await wait(backoffMs);
      } catch {
        break;
      }
    }

    throw lastTransientError || new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.');
  }

  return {
    assertConfigured,
    generateJson,
    getPlannerCooldowns: () => cooldowns.snapshot(),
    clearPlannerCooldowns: (modelId) => cooldowns.clear(modelId),
  };
}

const geminiProvider = createGeminiProvider({
  apiKey: () => process.env.GEMINI_API_KEY,
  model: () => resolveChatModel(),
  fetcher: (...args) => globalThis.fetch(...args),
});

module.exports = {
  DEFAULT_MODEL,
  TravelAiError,
  invalidModelOutput,
  resolveChatModel,
  resolvePlannerModel,
  resolvePlannerFallbackModels,
  resolvePlannerModelChain,
  classifyQuota429,
  parseRetryAfterMs,
  nextMidnightPacificMs,
  createModelCooldownStore,
  createGeminiProvider,
  geminiProvider,
};
