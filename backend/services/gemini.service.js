'use strict';

const dns = require('node:dns');
try { dns.setDefaultResultOrder?.('ipv4first'); } catch { /* ignore unsupported runtime */ }

const DEFAULT_MODEL = 'gemini-3.5-flash';
const FALLBACK_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];
const MODEL_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9.-]{0,100}$/;
const MAX_SHORT_TERM_COOLDOWN_MS = 15 * 60 * 1000;
const SHORT_TERM_STRIKE_WINDOW_MS = 5 * 60 * 1000;
const UNKNOWN_429_STRIKE_WINDOW_MS = 30 * 60 * 1000;

function isApiKeyAuthError(response, payload, safeMsg = '') {
  if (response?.status === 401) return true;
  if (payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) return true;
  if (/api[_\s-]*key[_\s-]*(?:invalid|expired|not\s+valid|missing)/i.test(String(safeMsg || ''))) return true;
  return false;
}

function classifyModelQuotaOrTokenError(response, payload, safeMsg = '', nowMs = Date.now(), priorStrikes = 0) {
  if (![400, 403].includes(response?.status)) return null;
  if (isApiKeyAuthError(response, payload, safeMsg)) return null;
  const details = Array.isArray(payload?.error?.details) ? payload.error.details : [];
  const detailText = details.map(d => JSON.stringify(d)).join(' ');
  const combined = `${payload?.error?.status || ''} ${payload?.error?.message || ''} ${safeMsg} ${detailText}`;
  const isQuotaOrBilling = /\b(?:resource_exhausted|quota_exceeded|quota\s+exceeded|quota\s+limit|exceeded\s+your\s+current\s+quota|billing|limit\s*[:=]\s*0|quotaValue["'\s:=]+0)\b/i.test(combined);
  const isTokenContextLimit = /\b(?:token\s+count\s+exceeds|exceeds\s+the\s+maximum\s+number\s+of\s+tokens|input\s+token\s+count|context\s+length|maximum\s+context|model\s+token\s+limit)\b/i.test(combined);
  if (!isQuotaOrBilling && !isTokenContextLimit) return null;
  if (isQuotaOrBilling) {
    const blockedUntil = nextMidnightPacificMs(nowMs);
    return {
      scope: 'daily',
      blockedUntil,
      waitMs: Math.max(0, blockedUntil - nowMs),
      reasonTag: `http_${response.status}_quota_limit`,
      quotaId: null,
      strikes: priorStrikes + 1,
      lastError: safeMsg,
    };
  }
  const waitMs = 300_000;
  return {
    scope: 'transient_token_limit',
    blockedUntil: nowMs + waitMs,
    waitMs,
    reasonTag: `http_${response.status}_token_limit`,
    quotaId: null,
    strikes: priorStrikes + 1,
    lastError: safeMsg,
  };
}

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

function resolveChatFallbackModels(env = process.env) {
  const primary = resolveChatModel(env);
  const seen = new Set([primary]);
  const list = [];
  if (typeof env?.GEMINI_CHAT_FALLBACK_MODELS === 'string') {
    for (const entry of env.GEMINI_CHAT_FALLBACK_MODELS.split(',')) {
      const cleaned = entry.trim().replace(/^models\//, '');
      if (!cleaned || seen.has(cleaned)) continue;
      seen.add(cleaned);
      list.push(cleaned);
    }
    return list;
  }
  for (const entry of FALLBACK_MODELS) {
    const cleaned = normalizeModelName(entry, '');
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    list.push(cleaned);
  }
  return list;
}

function resolveChatModelChain(env = process.env) {
  return [resolveChatModel(env), ...resolveChatFallbackModels(env)];
}

function resolvePlannerModel(env = process.env) {
  const chatModel = resolveChatModel(env);
  return normalizeModelName(env?.GEMINI_PLANNER_MODEL, chatModel);
}

function resolvePlannerFallbackModels(env = process.env) {
  const primary = resolvePlannerModel(env);
  // Deployments with just a key still need a way past a busy Flash model.
  // An explicitly empty list opts out, and custom primaries keep their routing.
  const raw = env?.GEMINI_PLANNER_FALLBACK_MODELS;
  if (typeof raw !== 'string') {
    return primary === DEFAULT_MODEL ? ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'] : [];
  }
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

function readApiKey(env, name) {
  // A hosting dashboard can retain quotes or the full NAME=value copied from dotenv.
  const raw = typeof env?.[name] === 'string' ? env[name].trim() : '';
  const value = raw.startsWith(name + '=') ? raw.slice(name.length + 1).trim() : raw;
  return value.replace(/^(['"])(.*)\1$/, '$2').trim();
}

function resolveGeminiApiKey(env = process.env) {
  return readApiKey(env, 'GEMINI_API_KEY');
}

function resolvePlannerApiKey(env = process.env) {
  return readApiKey(env, 'GEMINI_PLANNER_API_KEY') || resolveGeminiApiKey(env);
}

function resolvePlannerEditApiKey(env = process.env) {
  return readApiKey(env, 'GEMINI_PLANNER_EDIT_API_KEY') || resolveGeminiApiKey(env);
}

function resolvePlannerEditModel(env = process.env) {
  const plannerModel = resolvePlannerModel(env);
  return normalizeModelName(env?.GEMINI_PLANNER_EDIT_MODEL, plannerModel);
}

function resolvePlannerEditFallbackModels(env = process.env) {
  const primary = resolvePlannerEditModel(env);
  if (typeof env?.GEMINI_PLANNER_EDIT_FALLBACK_MODELS === 'string' && env.GEMINI_PLANNER_EDIT_FALLBACK_MODELS.trim() !== '') {
    const seen = new Set([primary]);
    const list = [];
    for (const entry of env.GEMINI_PLANNER_EDIT_FALLBACK_MODELS.split(',')) {
      const cleaned = entry.trim().replace(/^models\//, '');
      if (!cleaned || seen.has(cleaned)) continue;
      seen.add(cleaned);
      list.push(cleaned);
    }
    return list;
  }
  const seen = new Set([primary]);
  const list = [];
  for (const entry of resolvePlannerFallbackModels(env)) {
    const cleaned = normalizeModelName(entry, '');
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    list.push(cleaned);
  }
  return list;
}

function resolvePlannerEditModelChain(env = process.env) {
  return [resolvePlannerEditModel(env), ...resolvePlannerEditFallbackModels(env)];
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

function classifyQuota429(response, payload, nowMs = Date.now(), options = {}) {
  const { priorStrikes = 0, multiModel = true } = options || {};
  const details = Array.isArray(payload?.error?.details) ? payload.error.details : [];
  const violations = details.flatMap(d => (Array.isArray(d?.violations) ? d.violations : []));
  const quotaIds = violations.map(v => String(v?.quotaId || '')).filter(Boolean);
  const quotaMetrics = violations.map(v => String(v?.quotaMetric || '')).filter(Boolean);
  const descriptions = violations.map(v => String(v?.description || '')).filter(Boolean);
  const message = String(payload?.error?.message || '');
  const combined = [...quotaIds, ...quotaMetrics, ...descriptions, message].join(' ');

  const retryAfterMs = parseRetryAfterMs(response, payload, nowMs);

  // Priority 1: Hard zero limit (limit: 0 / quotaValue: "0") or ANY daily/RPD/TokensPerDay signal
  // NEVER let retryDelay or a co-occurring PerMinute violation downgrade a confirmed daily/limit:0 block.
  const isZeroLimit = violations.some(v => {
    const val = v?.quotaValue;
    return val === 0 || String(val ?? '').trim() === '0';
  }) || /\blimit\s*[:=]\s*0\b|quotaValue["'\s:=]+0\b/i.test(combined);

  const hasDailySignal = (
    quotaIds.some(id => /PerDay|RequestsPerDay|TokensPerDay|GenerateRequestsPerDay|Daily|RPD/i.test(id)) ||
    quotaMetrics.some(m => /per_day|requests_per_day|tokens_per_day|daily/i.test(m)) ||
    /\b(?:per\s*day|requests?\s*per\s*day|tokens?\s*per\s*day|daily\s+(?:quota|limit|request)|quota\s+for\s+the\s+day|rpd)\b/i.test(combined) ||
    /\bfree[_\s-]*tier\b[\s\S]{0,120}\b(?:limit\s*[:=]\s*0|exhausted|exceeded|quota)\b/i.test(combined)
  );

  if (isZeroLimit || hasDailySignal) {
    const blockedUntil = (retryAfterMs != null && retryAfterMs >= 3600_000)
      ? nowMs + retryAfterMs
      : nextMidnightPacificMs(nowMs);
    return {
      scope: 'daily',
      blockedUntil,
      waitMs: Math.max(0, blockedUntil - nowMs),
      reasonTag: isZeroLimit ? 'quota_limit_zero' : 'daily_quota_exhausted',
      quotaId: quotaIds[0] || null,
      strikes: priorStrikes + 1,
    };
  }

  const isExplicitShortTerm = quotaIds.some(id => /PerMinute|PerSecond|RPM|TPM|IPM/i.test(id)) ||
    /\b(?:per\s*minute|per\s*second|requests?\s*per\s*minute|tokens?\s*per\s*minute|rpm|tpm)\b/i.test(combined);

  // Priority 2: Explicit RPM/TPM or explicit retryDelay with strike escalation on repeated 429s
  if ((retryAfterMs != null && retryAfterMs > 0) || isExplicitShortTerm) {
    const baseWait = (retryAfterMs != null && retryAfterMs > 0)
      ? Math.min(Math.max(retryAfterMs, 1000), MAX_SHORT_TERM_COOLDOWN_MS)
      : 60_000;
    const nextStrikes = priorStrikes + 1;
    let waitMs = baseWait;
    if (nextStrikes >= 4) waitMs = Math.max(baseWait, 1800_000);
    else if (nextStrikes === 3) waitMs = Math.max(baseWait, 600_000);
    else if (nextStrikes === 2) waitMs = Math.max(baseWait, 180_000);
    return {
      scope: 'short_term',
      blockedUntil: nowMs + waitMs,
      waitMs,
      reasonTag: nextStrikes >= 2
        ? `short_term_escalated_s${nextStrikes}`
        : (retryAfterMs != null && retryAfterMs > 0 ? 'short_term_rate_limit' : 'per_minute_rate_limit'),
      quotaId: quotaIds[0] || null,
      strikes: nextStrikes,
    };
  }

  // Priority 3: Unclassified 429 — NEVER no_lock on multi-model chains!
  // Strike Escalation Circuit Breaker: Strike 1 -> 5m (300s), Strike 2 (within 30m) -> 30m (1800s), Strike 3+ -> daily until Pacific midnight.
  if (multiModel) {
    const nextStrikes = priorStrikes + 1;
    if (nextStrikes >= 3) {
      const blockedUntil = nextMidnightPacificMs(nowMs);
      return {
        scope: 'daily',
        blockedUntil,
        waitMs: Math.max(0, blockedUntil - nowMs),
        reasonTag: 'quota_429_unclassified_daily_escalation',
        quotaId: quotaIds[0] || null,
        strikes: nextStrikes,
      };
    }
    const waitMs = nextStrikes === 2 ? 1800_000 : 300_000;
    return {
      scope: 'unknown_strike',
      blockedUntil: nowMs + waitMs,
      waitMs,
      reasonTag: `quota_429_unclassified_strike_${nextStrikes}`,
      quotaId: quotaIds[0] || null,
      strikes: nextStrikes,
    };
  }

  return {
    scope: 'unknown',
    blockedUntil: null,
    waitMs: null,
    reasonTag: 'quota_429_unclassified',
    quotaId: quotaIds[0] || null,
    strikes: priorStrikes + 1,
  };
}

async function ensureCooldownTableOnDb(dbInst) {
  if (!dbInst || dbInst.open === false) return false;
  try {
    await dbInst.exec(`
      CREATE TABLE IF NOT EXISTS ai_model_cooldowns (
        model            TEXT    PRIMARY KEY,
        scope            TEXT    NOT NULL,
        reason_tag       TEXT    DEFAULT NULL,
        quota_id         TEXT    DEFAULT NULL,
        strikes          INTEGER NOT NULL DEFAULT 1,
        blocked_until_ms INTEGER NOT NULL,
        last_error       TEXT    DEFAULT NULL,
        updated_at       TEXT    NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_ai_model_cooldowns_until ON ai_model_cooldowns(blocked_until_ms);
    `);
    return true;
  } catch {
    return false;
  }
}

function createModelCooldownStore({ now = () => Date.now(), db = null, dbProvider = null, persist = false, pool = 'default' } = {}) {
  const entries = new Map();
  const poolPrefix = pool && pool !== 'default' ? `${pool}::` : '';
  const toDbModelKey = (modelId) => {
    const clean = normalizeModelName(modelId, '');
    return clean ? `${poolPrefix}${clean}` : '';
  };
  const fromDbModelKey = (rawKey) => {
    const str = String(rawKey || '').trim();
    if (poolPrefix) {
      if (!str.startsWith(poolPrefix)) return '';
      return normalizeModelName(str.slice(poolPrefix.length), '');
    }
    if (str.includes('::')) return '';
    return normalizeModelName(str, '');
  };
  let hydratedDbName = null;
  let hydrated = false;

  function resolveDb() {
    if (db) return db.open === false ? null : db;
    if (typeof dbProvider === 'function') {
      try {
        const inst = dbProvider();
        return inst && inst.open !== false ? inst : null;
      } catch {
        return null;
      }
    }
    if (persist) {
      try {
        const dbMod = require('../../database/db');
        const inst = dbMod.getDb();
        return inst && inst.open !== false ? inst : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  async function syncFromDb(force = false) {
    const dbInst = resolveDb();
    if (!dbInst) return null;
    const dbKey = dbInst.name || '__memory__';
    if (!force && hydrated && hydratedDbName === dbKey) return dbInst;
    if (!(await ensureCooldownTableOnDb(dbInst))) return null;
    try {
      entries.clear();
      const rows = await dbInst.all('SELECT model, scope, reason_tag, quota_id, strikes, blocked_until_ms, last_error, updated_at FROM ai_model_cooldowns');
      for (const row of rows) {
        const key = fromDbModelKey(row.model);
        if (!key) continue;
        const parsedUpdated = row.updated_at ? Date.parse(row.updated_at + (row.updated_at.endsWith('Z') ? '' : 'Z')) : NaN;
        entries.set(key, {
          model: key,
          scope: row.scope,
          reasonTag: row.reason_tag || null,
          quotaId: row.quota_id || null,
          strikes: Number(row.strikes) || 1,
          recordedAt: Number.isFinite(parsedUpdated) ? parsedUpdated : now(),
          blockedUntil: Number(row.blocked_until_ms) || 0,
          lastError: row.last_error || null,
        });
      }
      hydrated = true;
      hydratedDbName = dbKey;
    } catch {
      // Ignore read errors if DB is read-only or closing
    }
    return dbInst;
  }

  async function getActive(modelId) {
    await syncFromDb();
    const key = normalizeModelName(modelId, '');
    if (!key) return null;
    const entry = entries.get(key);
    if (!entry) return null;
    const currentNow = now();
    if (currentNow >= entry.blockedUntil) {
      // Keep strike history in memory/DB within the strike window so immediate repeat failures escalate!
      return null;
    }
    return {
      ...entry,
      remainingMs: Math.max(0, entry.blockedUntil - currentNow),
    };
  }

  async function getRecentStrikes(modelId, windowMs = UNKNOWN_429_STRIKE_WINDOW_MS) {
    await syncFromDb();
    const key = normalizeModelName(modelId, '');
    if (!key) return 0;
    const entry = entries.get(key);
    if (!entry) return 0;
    const currentNow = now();
    const refTs = Math.max(entry.recordedAt || 0, entry.blockedUntil || 0);
    const ageMs = currentNow - refTs;
    if (ageMs > windowMs) return 0;
    return Math.max(0, Number(entry.strikes) || 0);
  }

  async function record(modelId, classification) {
    const dbInst = await syncFromDb();
    const key = normalizeModelName(modelId, '');
    if (!key || !classification?.blockedUntil) return null;
    const currentNow = now();
    if (classification.blockedUntil <= currentNow) return null;
    const prev = entries.get(key);
    const prevRefTs = prev ? Math.max(prev.recordedAt || 0, prev.blockedUntil || 0) : 0;
    const prevStrikes = prev && (currentNow - prevRefTs) <= UNKNOWN_429_STRIKE_WINDOW_MS
      ? (Number(prev.strikes) || 0)
      : 0;
    const strikes = Number.isFinite(classification.strikes) && classification.strikes > 0
      ? classification.strikes
      : prevStrikes + 1;
    const entry = {
      model: key,
      scope: classification.scope,
      reasonTag: classification.reasonTag || null,
      quotaId: classification.quotaId || null,
      strikes,
      recordedAt: currentNow,
      blockedUntil: classification.blockedUntil,
      lastError: classification.lastError ? String(classification.lastError).slice(0, 300) : null,
    };
    entries.set(key, entry);
    if (dbInst) {
      try {
        await dbInst.run(`
          INSERT INTO ai_model_cooldowns (model, scope, reason_tag, quota_id, strikes, blocked_until_ms, last_error, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(model) DO UPDATE SET
            scope = excluded.scope,
            reason_tag = excluded.reason_tag,
            quota_id = excluded.quota_id,
            strikes = excluded.strikes,
            blocked_until_ms = excluded.blocked_until_ms,
            last_error = excluded.last_error,
            updated_at = excluded.updated_at
        `,
          toDbModelKey(entry.model),
          entry.scope,
          entry.reasonTag,
          entry.quotaId,
          entry.strikes,
          entry.blockedUntil,
          entry.lastError,
          new Date(currentNow).toISOString()
        );
      } catch {
        // Ignore write error on readonly DB
      }
    }
    return entry;
  }

  async function recordSuccess(modelId) {
    const dbInst = await syncFromDb();
    const key = normalizeModelName(modelId, '');
    if (!key) return;
    entries.delete(key);
    if (dbInst) {
      try {
        await dbInst.run('DELETE FROM ai_model_cooldowns WHERE model = ?', toDbModelKey(key));
      } catch {
        // Ignore
      }
    }
  }

  async function clear(modelId) {
    const dbInst = await syncFromDb();
    if (modelId) {
      const key = normalizeModelName(modelId, '');
      entries.delete(key);
      if (dbInst) {
        try { await dbInst.run('DELETE FROM ai_model_cooldowns WHERE model = ?', toDbModelKey(key)); } catch {}
      }
    } else {
      entries.clear();
      if (dbInst) {
        try {
          if (poolPrefix) {
            await dbInst.run('DELETE FROM ai_model_cooldowns WHERE model LIKE ?', `${poolPrefix}%`);
          } else {
            await dbInst.run("DELETE FROM ai_model_cooldowns WHERE model NOT LIKE '%::%'");
          }
        } catch {}
      }
    }
  }

  async function snapshot() {
    await syncFromDb();
    const currentNow = now();
    const active = {};
    for (const [k, v] of entries) {
      if (currentNow >= v.blockedUntil) continue;
      active[k] = { ...v, remainingMs: Math.max(0, v.blockedUntil - currentNow) };
    }
    return active;
  }

  return { getActive, getRecentStrikes, record, recordSuccess, clear, snapshot };
}

function pacificDateKey(nowMs = Date.now()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(nowMs));
  } catch {
    return new Date(nowMs).toISOString().slice(0, 10);
  }
}

function parseDailyLimitsEnv(raw = process.env?.GEMINI_MODEL_DAILY_LIMITS) {
  const map = new Map();
  if (raw && typeof raw === 'object' && !(raw instanceof Map)) {
    for (const [k, v] of Object.entries(raw)) {
      const m = normalizeModelName(k, '');
      const n = Number(v);
      if (m && Number.isFinite(n) && n > 0) map.set(m, Math.floor(n));
    }
    return map;
  }
  const str = typeof raw === 'string' ? raw : '';
  for (const part of str.split(',')) {
    const [rawModel, rawLimit] = part.split(/[:=]/).map(s => String(s || '').trim());
    const m = normalizeModelName(rawModel, '');
    const n = Number(rawLimit);
    if (m && Number.isFinite(n) && n > 0) map.set(m, Math.floor(n));
  }
  return map;
}

function createModelUsageStore({
  now = () => Date.now(),
  db = null,
  dbProvider = null,
  persist = false,
  dailyLimits = null,
  pool = 'default',
  envLimitVar = 'GEMINI_MODEL_DAILY_LIMITS',
} = {}) {
  const memory = new Map();
  const poolPrefix = pool && pool !== 'default' ? `${pool}::` : '';
  const toDbModelKey = (modelId) => {
    const clean = normalizeModelName(modelId, '');
    return clean ? `${poolPrefix}${clean}` : '';
  };
  const fromDbModelKey = (rawKey) => {
    const str = String(rawKey || '').trim();
    if (poolPrefix) {
      if (!str.startsWith(poolPrefix)) return '';
      return normalizeModelName(str.slice(poolPrefix.length), '');
    }
    if (str.includes('::')) return '';
    return normalizeModelName(str, '');
  };

  const resolveDb = () => {
    if (!persist && !db && !dbProvider) return null;
    try {
      if (db) return db;
      if (typeof dbProvider === 'function') return dbProvider();
      return require('../../database/db').getDb();
    } catch {
      return null;
    }
  };

  const ensureTable = async (conn) => {
    if (!conn) return false;
    try {
      await conn.exec(`
        CREATE TABLE IF NOT EXISTS ai_model_usage (
          model            TEXT    NOT NULL,
          usage_date_pt    TEXT    NOT NULL,
          request_count    INTEGER NOT NULL DEFAULT 0,
          success_count    INTEGER NOT NULL DEFAULT 0,
          error_count      INTEGER NOT NULL DEFAULT 0,
          quota_429_count  INTEGER NOT NULL DEFAULT 0,
          prompt_tokens    INTEGER NOT NULL DEFAULT 0,
          output_tokens    INTEGER NOT NULL DEFAULT 0,
          thought_tokens   INTEGER NOT NULL DEFAULT 0,
          last_used_at     TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (model, usage_date_pt)
        );
      `);
      return true;
    } catch {
      return false;
    }
  };

  const resolveLimit = (model) => {
    const m = normalizeModelName(model, '');
    if (!m) return null;
    if (dailyLimits instanceof Map) return dailyLimits.get(m) ?? null;
    if (dailyLimits && typeof dailyLimits === 'object') {
      const n = Number(dailyLimits[m]);
      if (Number.isFinite(n) && n > 0) return Math.floor(n);
    }
    const poolEnvLimits = envLimitVar ? parseDailyLimitsEnv(process.env?.[envLimitVar]) : new Map();
    if (poolEnvLimits.has(m)) return poolEnvLimits.get(m);
    if (envLimitVar !== 'GEMINI_MODEL_DAILY_LIMITS') {
      const fallbackEnvLimits = parseDailyLimitsEnv(process.env?.GEMINI_MODEL_DAILY_LIMITS);
      return fallbackEnvLimits.get(m) ?? null;
    }
    return null;
  };

  const getRow = async (model, dateKey = pacificDateKey(now())) => {
    const m = normalizeModelName(model, '');
    const dbModelKey = toDbModelKey(m);
    const key = `${m}::${dateKey}`;
    const conn = resolveDb();
    if (conn && await ensureTable(conn)) {
      try {
        const r = await conn.get('SELECT * FROM ai_model_usage WHERE model = ? AND usage_date_pt = ?', dbModelKey, dateKey);
        if (r) {
          const normalizedRow = { ...r, model: m };
          memory.set(key, normalizedRow);
          return { ...normalizedRow };
        }
      } catch { /* fallback to memory */ }
    }
    return memory.get(key) || {
      model: m,
      usage_date_pt: dateKey,
      request_count: 0,
      success_count: 0,
      error_count: 0,
      quota_429_count: 0,
      prompt_tokens: 0,
      output_tokens: 0,
      thought_tokens: 0,
      last_used_at: null,
    };
  };

  const bump = async (model, deltas = {}) => {
    const m = normalizeModelName(model, '');
    if (!m) return null;
    const nowMs = now();
    const dateKey = pacificDateKey(nowMs);
    const iso = new Date(nowMs).toISOString();
    const key = `${m}::${dateKey}`;
    const cur = await getRow(m, dateKey);
    const next = {
      model: m,
      usage_date_pt: dateKey,
      request_count: (cur.request_count || 0) + (deltas.request || 0),
      success_count: (cur.success_count || 0) + (deltas.success || 0),
      error_count: (cur.error_count || 0) + (deltas.error || 0),
      quota_429_count: (cur.quota_429_count || 0) + (deltas.quota429 || 0),
      prompt_tokens: (cur.prompt_tokens || 0) + (deltas.promptTokens || 0),
      output_tokens: (cur.output_tokens || 0) + (deltas.outputTokens || 0),
      thought_tokens: (cur.thought_tokens || 0) + (deltas.thoughtTokens || 0),
      last_used_at: iso,
    };
    memory.set(key, next);
    const conn = resolveDb();
    if (conn && await ensureTable(conn)) {
      try {
        await conn.run(`
          INSERT INTO ai_model_usage (
            model, usage_date_pt, request_count, success_count, error_count, quota_429_count,
            prompt_tokens, output_tokens, thought_tokens, last_used_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(model, usage_date_pt) DO UPDATE SET
            request_count   = ai_model_usage.request_count + excluded.request_count,
            success_count   = ai_model_usage.success_count + excluded.success_count,
            error_count     = ai_model_usage.error_count + excluded.error_count,
            quota_429_count = ai_model_usage.quota_429_count + excluded.quota_429_count,
            prompt_tokens   = ai_model_usage.prompt_tokens + excluded.prompt_tokens,
            output_tokens   = ai_model_usage.output_tokens + excluded.output_tokens,
            thought_tokens  = ai_model_usage.thought_tokens + excluded.thought_tokens,
            last_used_at    = excluded.last_used_at
        `,
          toDbModelKey(m), dateKey,
          deltas.request || 0,
          deltas.success || 0,
          deltas.error || 0,
          deltas.quota429 || 0,
          deltas.promptTokens || 0,
          deltas.outputTokens || 0,
          deltas.thoughtTokens || 0,
          iso
        );
      } catch { /* keep memory counter */ }
    }
    return next;
  };

  const recordAttempt = async (model) => await bump(model, { request: 1 });
  const recordSuccess = async (model, usageMetadata = null) => await bump(model, {
    success: 1,
    promptTokens: Number(usageMetadata?.promptTokenCount) || 0,
    outputTokens: Number(usageMetadata?.candidatesTokenCount) || 0,
    thoughtTokens: Number(usageMetadata?.thoughtsTokenCount) || 0,
  });
  const recordError = async (model, { is429 = false } = {}) => await bump(model, {
    error: 1,
    quota429: is429 ? 1 : 0,
  });

  const isDailyLimitReached = async (model) => {
    const limit = resolveLimit(model);
    if (!limit) return { reached: false, used: 0, limit: null };
    const row = await getRow(model);
    const used = Number(row?.request_count || 0);
    return { reached: used >= limit, used, limit };
  };

  const snapshot = async (dateKey = pacificDateKey(now())) => {
    const rowsByModel = new Map();
    const conn = resolveDb();
    if (conn && await ensureTable(conn)) {
      try {
        const dbRows = await conn.all('SELECT * FROM ai_model_usage WHERE usage_date_pt = ? ORDER BY request_count DESC', dateKey);
        for (const r of dbRows) {
          const cleanModel = fromDbModelKey(r.model);
          if (!cleanModel) continue;
          rowsByModel.set(cleanModel, { ...r, model: cleanModel });
        }
      } catch { /* fallback to memory */ }
    }
    for (const r of memory.values()) {
      if (r.usage_date_pt === dateKey && !rowsByModel.has(r.model)) {
        rowsByModel.set(r.model, { ...r });
      }
    }
    const models = [...rowsByModel.values()].map(r => {
      const limit = resolveLimit(r.model);
      return {
        ...r,
        dailyLimit: limit,
        remainingRequests: limit != null ? Math.max(0, limit - (r.request_count || 0)) : null,
      };
    });
    const totals = models.reduce((acc, m) => ({
      requests: acc.requests + (m.request_count || 0),
      successes: acc.successes + (m.success_count || 0),
      errors: acc.errors + (m.error_count || 0),
      quota429s: acc.quota429s + (m.quota_429_count || 0),
      promptTokens: acc.promptTokens + (m.prompt_tokens || 0),
      outputTokens: acc.outputTokens + (m.output_tokens || 0),
      thoughtTokens: acc.thoughtTokens + (m.thought_tokens || 0),
    }), { requests: 0, successes: 0, errors: 0, quota429s: 0, promptTokens: 0, outputTokens: 0, thoughtTokens: 0 });
    return { datePt: dateKey, models, totals };
  };

  const reset = () => {
    memory.clear();
  };

  return { recordAttempt, recordSuccess, recordError, isDailyLimitReached, getRow, snapshot, reset };
}

function buildGenerationConfig(activeModel, schema, maxOutputTokens, isPlannerTask, temperature) {
  // Thinking models (gemini-4-hydrogen, gemini-3.8-flash, gemini-3.6-flash, gemini-3.5-flash) count thoughtsTokenCount against maxOutputTokens.
  // Cap thinkingBudget cleanly so multi-province JSON schedules finish fast (~10-20s) without burning the fallback timeout budget.
  const isGemini4 = /^gemini-4-/i.test(activeModel);
  const isFlash38 = /^gemini-3\.8-/i.test(activeModel);
  const isFlash36 = /^gemini-3\.6-/i.test(activeModel);
  const isThinkingFlash35 = /^gemini-3\.5-flash(?:$|-0|-preview)/i.test(activeModel);
  let effectiveMaxOutputTokens = maxOutputTokens;

  if (isGemini4 && Number.isFinite(maxOutputTokens)) {
    effectiveMaxOutputTokens = isPlannerTask
      ? Math.min(32768, Math.max(maxOutputTokens, Math.round(maxOutputTokens * 2.5), 16384))
      : (maxOutputTokens >= 256 ? Math.min(8192, Math.max(maxOutputTokens, 2048)) : maxOutputTokens);
  } else if ((isFlash38 || isFlash36) && Number.isFinite(maxOutputTokens)) {
    effectiveMaxOutputTokens = isPlannerTask
      ? Math.min(24576, Math.max(maxOutputTokens, 14336))
      : (maxOutputTokens >= 256 ? Math.min(8192, Math.max(maxOutputTokens, 2048)) : maxOutputTokens);
  } else if (isThinkingFlash35 && Number.isFinite(maxOutputTokens)) {
    effectiveMaxOutputTokens = isPlannerTask
      ? Math.min(16384, Math.max(maxOutputTokens, 12288))
      : (maxOutputTokens >= 256 ? Math.min(8192, Math.max(maxOutputTokens, 2048)) : maxOutputTokens);
  } else if (isPlannerTask && Number.isFinite(maxOutputTokens)) {
    const cap = /^gemini-3\.1-/i.test(activeModel) ? 8192 : 16384;
    effectiveMaxOutputTokens = Math.min(cap, Math.max(maxOutputTokens, 8192));
  }

  const generationConfig = {
    responseMimeType: 'application/json',
    responseJsonSchema: schema,
    maxOutputTokens: effectiveMaxOutputTokens,
    ...(typeof temperature === 'number' && Number.isFinite(temperature) ? { temperature } : {}),
  };
  if (isGemini4 || isFlash38 || isFlash36 || isThinkingFlash35) {
    generationConfig.thinkingConfig = {
      thinkingBudget: isPlannerTask ? 512 : (Number.isFinite(maxOutputTokens) && maxOutputTokens < 256 ? 0 : 256),
    };
  }
  return generationConfig;
}

function createGeminiProvider({
  apiKey,
  plannerApiKey = null,
  plannerEditApiKey = null,
  model = DEFAULT_MODEL,
  fallbackModels = FALLBACK_MODELS,
  fetcher = globalThis.fetch,
  timeoutMs = 115000,
  now = () => Date.now(),
  cooldownStore,
  usageStore: customUsageStore,
  plannerEditCooldownStore = null,
  plannerEditUsageStore = null,
  dailyLimits = null,
  plannerEditDailyLimits = null,
  db = null,
  dbProvider = null,
  persistCooldowns = false,
  persistUsage = persistCooldowns,
} = {}) {
  const cooldowns = cooldownStore || createModelCooldownStore({ now, db, dbProvider, persist: persistCooldowns, pool: 'default' });
  const usageTracker = customUsageStore || createModelUsageStore({ now, db, dbProvider, persist: persistUsage, dailyLimits, pool: 'default', envLimitVar: 'GEMINI_MODEL_DAILY_LIMITS' });
  const generationCooldowns = createModelCooldownStore({ now, db, dbProvider, persist: persistCooldowns, pool: 'planner_generate' });
  const generationUsage = createModelUsageStore({
    now, db, dbProvider, persist: persistUsage, pool: 'planner_generate',
    envLimitVar: 'GEMINI_PLANNER_DAILY_LIMITS',
  });
  const plannerEditCooldowns = plannerEditCooldownStore || createModelCooldownStore({ now, db, dbProvider, persist: persistCooldowns, pool: 'planner_edit' });
  const plannerEditUsage = plannerEditUsageStore || createModelUsageStore({
    now, db, dbProvider, persist: persistUsage,
    dailyLimits: plannerEditDailyLimits,
    pool: 'planner_edit',
    envLimitVar: 'GEMINI_PLANNER_EDIT_DAILY_LIMITS',
  });

  const getKey = typeof apiKey === 'function'
    ? () => String(apiKey() || '').trim()
    : () => String(apiKey || '').trim();
  const getPlannerKey = typeof plannerApiKey === 'function'
    ? () => String(plannerApiKey() || '').trim()
    : () => String(plannerApiKey || '').trim();

  const getPlannerEditKey = typeof plannerEditApiKey === 'function'
    ? () => String(plannerEditApiKey() || '').trim()
    : () => String(plannerEditApiKey || '').trim();

  function selectPoolForTask(task = 'default', explicitApiKey = '') {
    const isPlannerEditTask = task === 'planner_chat' || task === 'planner_revise';
    const defaultKey = getKey();
    const editKey = getPlannerEditKey();
    const forcedKey = typeof explicitApiKey === 'string' ? explicitApiKey.trim() : '';
    const isGeneration = task === 'planner_generate';
    const effectiveKey = forcedKey || (isGeneration ? getPlannerKey() : isPlannerEditTask ? editKey : '') || defaultKey;
    // Sharing a key must also share its counters and cooldowns. Never persist the key itself.
    const dedicated = effectiveKey && effectiveKey !== defaultKey;
    if (isGeneration && dedicated && effectiveKey !== editKey) {
      return { key: effectiveKey, poolName: 'planner_generate',
        activeCooldowns: generationCooldowns, activeUsageTracker: generationUsage };
    }
    const useDedicatedEditPool = dedicated && (isPlannerEditTask || (isGeneration && effectiveKey === editKey));
    return {
      key: effectiveKey,
      poolName: useDedicatedEditPool ? 'planner_edit' : 'default',
      activeCooldowns: useDedicatedEditPool ? plannerEditCooldowns : cooldowns,
      activeUsageTracker: useDedicatedEditPool ? plannerEditUsage : usageTracker,
    };
  }

  const resolveDefaultModel = typeof model === 'function'
    ? () => normalizeModelName(model(), DEFAULT_MODEL)
    : () => normalizeModelName(model, DEFAULT_MODEL);

  const resolveDefaultChatFallbacks = typeof fallbackModels === 'function'
    ? () => {
      const list = fallbackModels();
      return Array.isArray(list) ? list : FALLBACK_MODELS;
    }
    : () => (Array.isArray(fallbackModels) ? fallbackModels : FALLBACK_MODELS);

  function resolveRequestModel(requestModel) {
    const raw = requestModel != null && String(requestModel).trim() !== ''
      ? String(requestModel).trim().replace(/^models\//, '')
      : resolveDefaultModel();
    return raw;
  }

  function assertConfigured(requestModel, options = {}) {
    const pool = selectPoolForTask(options?.task, options?.apiKey);
    const modelId = resolveRequestModel(requestModel);
    if (!pool.key) throw new TravelAiError('AI_NOT_CONFIGURED', 503, 'Trợ lý AI chưa được cấu hình khóa Gemini.');
    if (!MODEL_NAME_PATTERN.test(modelId)) {
      throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Tên mô hình Gemini đang cấu hình không hợp lệ.');
    }
    return {
      key: pool.key,
      modelId,
      poolName: pool.poolName,
      activeCooldowns: pool.activeCooldowns,
      activeUsageTracker: pool.activeUsageTracker,
    };
  }

  async function generatePlannerJson({
    key,
    poolName = 'default',
    activeCooldowns = cooldowns,
    activeUsageTracker = usageTracker,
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
    const isPlannerChat = task === 'planner_chat';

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

    // Filter out models currently in active cooldown OR proactively at their configured daily safe limit
    const skippedModels = [];
    const activeCandidates = [];
    for (const candidate of fullChain) {
      const activeCooldown = await activeCooldowns.getActive(candidate);
      if (activeCooldown) {
        skippedModels.push({
          model: candidate,
          scope: activeCooldown.scope,
          reasonTag: activeCooldown.reasonTag,
          strikes: activeCooldown.strikes || 1,
          remainingMs: activeCooldown.remainingMs,
          blockedUntil: new Date(activeCooldown.blockedUntil).toISOString(),
        });
        continue;
      }
      const limitCheck = fullChain.length > 1 ? await activeUsageTracker.isDailyLimitReached(candidate) : { reached: false };
      if (limitCheck.reached) {
        const untilMs = nextMidnightPacificMs(now());
        skippedModels.push({
          model: candidate,
          scope: 'daily_limit_guard',
          reasonTag: `daily_limit_${limitCheck.used}_of_${limitCheck.limit}`,
          strikes: 1,
          remainingMs: Math.max(60_000, untilMs - now()),
          blockedUntil: new Date(untilMs).toISOString(),
        });
        continue;
      }
      activeCandidates.push(candidate);
    }

    if (skippedModels.length) {
      const skipText = skippedModels
        .map(s => `${s.model}(scope=${s.scope},strikes=${s.strikes || 1},còn ${Math.ceil(s.remainingMs / 1000)}s)`)
        .join(', ');
      console.info(`[Gemini] PLANNER_SKIP task=${task} keyPool=${poolName} skipped=${skipText}`);
    }

    // If every configured model was only temporarily marked with transient cooldowns (not 429 quota),
    // restore the full non-404 recovery chain ordered fastest-first (-lite models first) so retries still have multi-tier fallback!
    const isTransientScope = s => ['transient_503', 'transient_timeout', 'transient_max_tokens', 'transient_token_limit', 'model_404'].includes(s.scope);
    if (!activeCandidates.length && skippedModels.length && skippedModels.every(isTransientScope)) {
      const non404 = fullChain.filter(m => !skippedModels.some(s => s.model === m && s.scope === 'model_404'));
      const pool = non404.length ? non404 : [fullChain[fullChain.length - 1]];
      const liteModels = pool.filter(m => /-lite\b/i.test(m));
      const nonLiteModels = pool.filter(m => !/-lite\b/i.test(m)).reverse();
      const recoveryChain = [...liteModels, ...nonLiteModels];
      for (const m of recoveryChain) await activeCooldowns.clear(m);
      activeCandidates.push(...recoveryChain);
    }

    if (!activeCandidates.length) {
      const minRemainingMs = Math.min(...skippedModels.map(s => s.remainingMs));
      const retryAfterSeconds = Math.max(1, Math.ceil(minRemainingMs / 1000));
      console.error(
        `[Gemini] PLANNER_EXHAUSTED task=${task} keyPool=${poolName} tried=none skipped=${skippedModels.map(s => s.model).join(',')} retryAfterSec=${retryAfterSeconds}`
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
    const minRemainingForFallbackMs = Math.min(4000, Math.max(25, Math.floor(effectiveTimeoutMs * 0.1)));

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

      // Smart model-aware timeout budget allocation across 2-6 tier chains:
      // - Primary gemini-4-* gets up to 24s when ample budget remains so a hanging primary switches cleanly in time.
      // - Middle thinking tiers (3.8-flash, 3.5-flash, 3.6-flash) cap at 15s when fallbacks remain so a hanging tier NEVER starves fast -lite fallbacks!
      // - Always reserve >=22s for remaining fast -lite fallback tiers (which finish in ~4-10s).
      const remainingModelsCount = activeCandidates.length - i;
      const isLiteModel = /-lite\b/i.test(activeModel);
      const isPrimaryGemini4 = i === 0 && /^gemini-4-/i.test(activeModel);
      const reserveForLaterMs = nextModel
        ? Math.min(28000, (remainingModelsCount - 1) * (isPlannerChat ? 6000 : 12000))
        : 0;
      const fairShareMs = Math.max(15, Math.floor(remainingMs / remainingModelsCount));
      let perAttemptMs;
      if (!nextModel) {
        perAttemptMs = Math.min(remainingMs, isLiteModel ? 38000 : 48000);
      } else if (effectiveTimeoutMs < 5000) {
        perAttemptMs = fairShareMs;
      } else if (isPlannerChat) {
        perAttemptMs = Math.min(isLiteModel ? 18000 : 14000, Math.max(4500, fairShareMs));
      } else if (isPrimaryGemini4 && remainingMs >= 65000) {
        perAttemptMs = Math.min(24000, Math.max(12000, remainingMs - reserveForLaterMs));
      } else if (isLiteModel) {
        perAttemptMs = Math.min(26000, Math.max(8000, Math.min(remainingMs - 8000, Math.max(fairShareMs, 12000))));
      } else if (remainingModelsCount === 2 && remainingMs >= 52000) {
        perAttemptMs = Math.min(24000, Math.max(14000, remainingMs - 26000));
      } else {
        perAttemptMs = Math.min(18000, Math.max(Math.min(10000, fairShareMs), remainingMs - reserveForLaterMs));
      }
      if (nextModel && effectiveTimeoutMs >= 5000) {
        const hardReserve = Math.min(remainingMs - 4000, Math.max(4500, (remainingModelsCount - 1) * 4500));
        if (hardReserve > 0 && remainingMs - perAttemptMs < hardReserve) {
          perAttemptMs = Math.max(4000, fairShareMs);
        }
      }
      const attemptSignal = AbortSignal.timeout(Math.max(1, perAttemptMs));
      const chatSafeMaxOut = isPlannerChat && Number.isFinite(maxOutputTokens)
        ? Math.max(maxOutputTokens, 3072)
        : maxOutputTokens;
      const generationConfig = buildGenerationConfig(activeModel, schema, chatSafeMaxOut, !isPlannerChat, temperature);

      attemptedModels.push(activeModel);
      await activeUsageTracker.recordAttempt(activeModel);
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
        await activeUsageTracker.recordError(activeModel, { is429: false });
        if (err instanceof TravelAiError) throw err;
        const leftAfterErrMs = deadline - Date.now();
        if (attemptSignal.aborted) {
          const timeoutReason = `Timeout after ${Math.round(perAttemptMs)}ms`;
          let cdNote = 'no_lock';
          if (fullChain.length > 1) {
            const priorTimeoutStrikes = await activeCooldowns.getRecentStrikes(activeModel, 15 * 60 * 1000);
            const waitMs = priorTimeoutStrikes >= 2 ? 900_000 : (priorTimeoutStrikes >= 1 ? 300_000 : 90_000);
            const rec = await activeCooldowns.record(activeModel, {
              scope: 'transient_timeout',
              reasonTag: 'attempt_timeout',
              waitMs,
              blockedUntil: now() + waitMs,
              strikes: priorTimeoutStrikes + 1,
              lastError: timeoutReason,
            });
            cdNote = `transient_timeout:${Math.round(waitMs / 1000)}s(strikes=${rec?.strikes || priorTimeoutStrikes + 1})`;
          }
          if (nextModel && leftAfterErrMs >= minRemainingForFallbackMs) {
            transitions.push({
              from: activeModel,
              to: nextModel,
              status: 504,
              scope: fullChain.length > 1 ? 'transient_timeout' : 'timeout',
              reason: 'attempt_timeout',
            });
            console.warn(
              `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=504(${timeoutReason}) cooldown=${cdNote} remainingMs=${Math.round(leftAfterErrMs)}`
            );
            continue;
          }
          console.error(
            `[Gemini] PLANNER_TIMEOUT task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} model=${activeModel} elapsedMs=${Math.max(0, now() - startedAt)}`
          );
          throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
            task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, reason: timeoutReason,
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
            `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=NETWORK(${netMsg}) remainingMs=${Math.round(leftAfterErrMs)}`
          );
          continue;
        }
        console.error(`[Gemini] NETWORK_ERROR task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} model=${activeModel} reason=${netMsg}`);
        throw new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.', {
          task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, reason: netMsg,
        });
      }

      if (!response.ok) {
        await activeUsageTracker.recordError(activeModel, { is429: response.status === 429 });
      }
      const safeMsg = sanitizeLogText(payload?.error?.message || payload?.error?.status || `HTTP ${response.status}`, key);

      // ── HTTP 429: Quota / Rate limit -> Strike Escalation Circuit Breaker + switch to next tier ──
      if (response.status === 429) {
        const recentShortStrikes = await activeCooldowns.getRecentStrikes(activeModel, SHORT_TERM_STRIKE_WINDOW_MS);
        const recentUnknownStrikes = await activeCooldowns.getRecentStrikes(activeModel, UNKNOWN_429_STRIKE_WINDOW_MS);
        // Probe base classification first to pick appropriate strike window (5m for short_term vs 30m for unclassified)
        const probe = classifyQuota429(response, payload, now(), { priorStrikes: 0, multiModel: fullChain.length > 1 });
        const priorStrikes = probe.scope === 'short_term' ? recentShortStrikes : recentUnknownStrikes;
        const classification = classifyQuota429(response, payload, now(), { priorStrikes, multiModel: fullChain.length > 1 });
        let recorded = null;
        if (classification.blockedUntil) {
          recorded = await activeCooldowns.record(activeModel, { ...classification, lastError: safeMsg });
        }
        const strikeCount = recorded?.strikes || classification.strikes || 1;
        const transition = {
          from: activeModel,
          to: nextModel,
          status: 429,
          scope: classification.scope,
          reason: classification.reasonTag,
          strikes: strikeCount,
          ...(classification.waitMs != null ? { waitSeconds: Math.ceil(classification.waitMs / 1000) } : {}),
        };
        transitions.push(transition);

        if (nextModel) {
          const cdNote = classification.waitMs != null
            ? `${classification.scope}:${Math.ceil(classification.waitMs / 1000)}s`
            : 'no_lock';
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=429(${classification.reasonTag}) cooldownScope=${classification.scope} cooldown=${cdNote} strikes=${strikeCount}`
          );
          continue;
        }

        console.error(
          `[Gemini] PLANNER_EXHAUSTED task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} skipped=${skippedModels.map(s => s.model).join(',') || 'none'} status=429 cooldownScope=${classification.scope} strikes=${strikeCount} reason=${safeMsg}`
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
            keyPool: poolName,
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

      // ── Auth 401 / API_KEY_INVALID -> STOP IMMEDIATELY (never fallback) ──
      if (isApiKeyAuthError(response, payload, safeMsg)) {
        console.error(`[Gemini] AUTH_REJECTED task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} model=${activeModel} status=${response.status} reason=${safeMsg}`);
        throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.', {
          task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: response.status, reason: safeMsg,
        });
      }

      // ── HTTP 400 / 403 model-specific quota/billing/context/token-limit -> record cooldown & switch tier ──
      if ([400, 403].includes(response.status)) {
        const priorStrikes = await activeCooldowns.getRecentStrikes(activeModel, UNKNOWN_429_STRIKE_WINDOW_MS);
        const quota40x = classifyModelQuotaOrTokenError(response, payload, safeMsg, now(), priorStrikes);
        if (quota40x && fullChain.length > 1) {
          const recorded = await activeCooldowns.record(activeModel, quota40x);
          const strikeCount = recorded?.strikes || quota40x.strikes || 1;
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: response.status,
            scope: quota40x.scope,
            reason: quota40x.reasonTag,
            strikes: strikeCount,
            waitSeconds: Math.ceil(quota40x.waitMs / 1000),
          });
          if (nextModel && (deadline - Date.now()) >= minRemainingForFallbackMs) {
            console.warn(
              `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=${response.status}(${quota40x.reasonTag}) cooldownScope=${quota40x.scope} cooldown=${quota40x.scope}:${Math.ceil(quota40x.waitMs / 1000)}s strikes=${strikeCount}`
            );
            continue;
          }
        }
        if (quota40x?.scope === 'daily') {
          throw new TravelAiError('AI_QUOTA', 429, 'Gemini đã hết hạn mức hoặc cần kiểm tra thanh toán của dự án.', {
            task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: response.status,
          });
        }
        if (response.status === 403 && !quota40x) {
          console.error(`[Gemini] AUTH_REJECTED task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} model=${activeModel} status=403 reason=${safeMsg}`);
          throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.', {
            task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: 403, reason: safeMsg,
          });
        }
      }
      if (response.status === 404) {
        if (nextModel && fullChain.length > 1) {
          const waitMs = MAX_SHORT_TERM_COOLDOWN_MS;
          await activeCooldowns.record(activeModel, {
            scope: 'model_404',
            reasonTag: 'http_404_not_found',
            waitMs,
            blockedUntil: now() + waitMs,
          });
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: 404,
            scope: 'model_404',
            reason: 'http_404',
          });
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=404(${safeMsg}) cooldown=model_404:900s`
          );
          continue;
        }
        console.error(`[Gemini] MODEL_UNAVAILABLE task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} model=${activeModel} status=404 reason=${safeMsg}`);
        throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, `Mô hình Gemini (${activeModel}) chưa khả dụng cho dự án.`, {
          task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: 404, reason: safeMsg,
        });
      }
      if (!response.ok) {
        const is5xx = [500, 502, 503, 504].includes(response.status);
        if (is5xx) {
          let cdNote = 'no_lock';
          if (response.status === 503 && fullChain.length > 1) {
            const prior503Strikes = await activeCooldowns.getRecentStrikes(activeModel, 15 * 60 * 1000);
            const waitMs = prior503Strikes >= 2 ? 600_000 : (prior503Strikes >= 1 ? 240_000 : 75_000);
            const rec = await activeCooldowns.record(activeModel, {
              scope: 'transient_503',
              reasonTag: 'http_503_high_demand',
              waitMs,
              blockedUntil: now() + waitMs,
              strikes: prior503Strikes + 1,
              lastError: safeMsg,
            });
            cdNote = `transient_503:${Math.round(waitMs / 1000)}s(strikes=${rec?.strikes || prior503Strikes + 1})`;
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
              `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=${response.status}(${safeMsg}) cooldown=${cdNote}`
            );
            continue;
          }
        }
        console.error(
          `[Gemini] ${is5xx ? 'TRANSIENT_ERROR' : 'REQUEST_REJECTED'} task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} model=${activeModel} status=${response.status} reason=${safeMsg}`
        );
        throw new TravelAiError(
          'AI_UNAVAILABLE',
          503,
          is5xx ? 'Gemini đang quá tải tạm thời. Bạn có thể thử lại sau ít giây.' : 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.',
          { task, keyPool: poolName, requestedModel, model: activeModel, attemptedModels, skippedModels, transitions, httpStatus: response.status, reason: safeMsg }
        );
      }

      const candidate = payload?.candidates?.[0];
      if (candidate?.finishReason === 'SAFETY' || payload?.promptFeedback?.blockReason) {
        console.warn(`[Gemini] BLOCKED task=${task} keyPool=${poolName} model=${activeModel} reason=${candidate?.finishReason || payload?.promptFeedback?.blockReason}`);
        throw new TravelAiError('AI_BLOCKED', 422, 'Gemini không thể trả lời nội dung này. Bạn có thể đổi cách hỏi.');
      }
      if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
        const isMaxTokens = candidate.finishReason === 'MAX_TOKENS';
        let cdNote = 'no_lock';
        let recordedStrikes = 0;
        if (isMaxTokens && fullChain.length > 1) {
          const waitMs = 180_000;
          const rec = await activeCooldowns.record(activeModel, {
            scope: 'transient_max_tokens',
            reasonTag: 'finish_max_tokens',
            waitMs,
            blockedUntil: now() + waitMs,
            lastError: 'finishReason=MAX_TOKENS',
          });
          recordedStrikes = rec?.strikes || 1;
          cdNote = 'transient_max_tokens:180s';
        }
        console.warn(`[Gemini] INVALID_FINISH task=${task} keyPool=${poolName} model=${activeModel} finishReason=${candidate.finishReason} cooldown=${cdNote}`);
        if (nextModel && (deadline - Date.now()) >= minRemainingForFallbackMs) {
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: 502,
            scope: isMaxTokens ? 'transient_max_tokens' : 'invalid_finish',
            reason: `finish_${candidate.finishReason}`,
            ...(recordedStrikes ? { strikes: recordedStrikes } : {}),
          });
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=INVALID_FINISH(${candidate.finishReason}) cooldown=${cdNote}`
          );
          continue;
        }
        throw invalidModelOutput();
      }

      const output = candidate?.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
        .map(part => part.text).join('');
      try {
        const parsed = JSON.parse(stripJsonFences(output));
        await activeCooldowns.recordSuccess(activeModel);
        await activeUsageTracker.recordSuccess(activeModel, payload?.usageMetadata);
        if (parsed && typeof parsed === 'object') {
          Object.defineProperty(parsed, '_plannerMeta', {
            value: {
              keyPool: poolName,
              requestedModel,
              finalModel: activeModel,
              attemptedModels: [...attemptedModels],
              skippedModels,
              transitions,
            },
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
          `[Gemini] PLANNER_OK task=${task} keyPool=${poolName} tried=${attemptedModels.join('->')} skipped=${skippedSummary} switches=${switchSummary} finalModel=${activeModel} fallback=${activeModel !== requestedModel} status=200 durationMs=${Math.max(0, now() - startedAt)}${usageNote}`
        );
        return parsed;
      } catch {
        console.warn(`[Gemini] INVALID_JSON task=${task} keyPool=${poolName} model=${activeModel} outputLen=${output ? output.length : 0}`);
        if (nextModel && (deadline - Date.now()) >= minRemainingForFallbackMs) {
          transitions.push({
            from: activeModel,
            to: nextModel,
            status: 502,
            scope: 'invalid_json',
            reason: 'malformed_json',
          });
          console.warn(
            `[Gemini] PLANNER_SWITCH task=${task} keyPool=${poolName} from=${activeModel} to=${nextModel} reason=INVALID_JSON`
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
    apiKey: requestApiKey,
    task = 'default',
    allowModelFallback,
    timeoutMs: requestTimeoutMs,
  }) {
    const {
      key,
      modelId: requestedModel,
      poolName,
      activeCooldowns,
      activeUsageTracker,
    } = assertConfigured(requestModel, { task, apiKey: requestApiKey });
    const isPlannerTask = String(task || '').startsWith('planner_');
    const isPlannerChat = task === 'planner_chat';
    const defaultTaskTimeoutMs = isPlannerChat
      ? Math.min(timeoutMs, 60000)
      : (isPlannerTask ? timeoutMs : Math.min(timeoutMs, 28000));
    const effectiveTimeoutMs = Number.isFinite(requestTimeoutMs) && requestTimeoutMs > 0
      ? requestTimeoutMs
      : defaultTaskTimeoutMs;

    if (isPlannerTask) {
      const effectiveFallbacks = Array.isArray(requestFallbackModels)
        ? requestFallbackModels
        : (isPlannerChat && allowModelFallback !== false ? resolveDefaultChatFallbacks() : []);
      return generatePlannerJson({
        key,
        poolName,
        activeCooldowns,
        activeUsageTracker,
        requestedModel,
        requestFallbackModels: effectiveFallbacks,
        system,
        input,
        schema,
        maxOutputTokens,
        temperature,
        task,
        effectiveTimeoutMs,
      });
    }

    // Non-planner path (`chat_floating`, `planner_chat`, `chat`):
    // Fast single-pass chain over GEMINI_MODEL + GEMINI_CHAT_FALLBACK_MODELS (default gemini-3.5-flash -> gemini-3.5-flash-lite)
    // with shared cooldown store, 12-15s per-attempt timeout cap, and instant switch on 429 / 5xx / timeout / network error.
    const deadline = Date.now() + effectiveTimeoutMs;
    const startedAt = now();
    const enableFallback = allowModelFallback !== undefined ? Boolean(allowModelFallback) : true;
    const rawChatFallbacks = Array.isArray(requestFallbackModels)
      ? requestFallbackModels
      : resolveDefaultChatFallbacks();

    const seenChat = new Set([requestedModel]);
    const fullChatChain = [requestedModel];
    if (enableFallback) {
      for (const candidate of rawChatFallbacks) {
        const cleaned = normalizeModelName(candidate, '');
        if (!cleaned || seenChat.has(cleaned) || !MODEL_NAME_PATTERN.test(cleaned)) continue;
        seenChat.add(cleaned);
        fullChatChain.push(cleaned);
      }
    }

    const skippedChatModels = [];
    const candidates = [];
    for (const candidate of fullChatChain) {
      const activeCd = fullChatChain.length > 1 ? await cooldowns.getActive(candidate) : null;
      if (activeCd) {
        skippedChatModels.push({ model: candidate, scope: activeCd.scope, remainingMs: activeCd.remainingMs });
        continue;
      }
      const limitCheck = fullChatChain.length > 1 ? await usageTracker.isDailyLimitReached(candidate) : { reached: false };
      if (limitCheck.reached) {
        const untilMs = nextMidnightPacificMs(now());
        skippedChatModels.push({ model: candidate, scope: 'daily_limit_guard', remainingMs: Math.max(60_000, untilMs - now()) });
        continue;
      }
      candidates.push(candidate);
    }

    if (skippedChatModels.length) {
      console.info(
        `[Gemini] CHAT_SKIP task=${task} skipped=${skippedChatModels.map(s => `${s.model}(${s.scope}, còn ${Math.ceil(s.remainingMs / 1000)}s)`).join(', ')}`
      );
    }

    if (!candidates.length && skippedChatModels.length) {
      const allTransient = skippedChatModels.every(s => ['transient_503', 'transient_timeout', 'model_404'].includes(s.scope));
      if (allTransient) {
        const recovery = [...fullChatChain].reverse().find(m => !skippedChatModels.some(s => s.model === m && s.scope === 'model_404')) || fullChatChain[fullChatChain.length - 1];
        await cooldowns.clear(recovery);
        candidates.push(recovery);
      } else {
        throw new TravelAiError('AI_QUOTA', 429, 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.', {
          task,
          requestedModel,
          model: requestedModel,
          skippedModels: skippedChatModels,
          httpStatus: 429,
          reason: 'All configured chat models are in quota cooldown.',
        });
      }
    }

    const minChatRemainingMs = Math.min(2000, Math.max(10, Math.floor(effectiveTimeoutMs * 0.15)));
    let lastError = null;
    let lastFallbackReason = '';

    for (let i = 0; i < candidates.length; i++) {
      const activeModel = candidates[i];
      const nextModel = candidates[i + 1] || null;
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 8) {
        console.error(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} elapsedMs=${Math.max(0, now() - startedAt)}`);
        throw lastError || new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
          task, requestedModel, reason: 'Deadline exceeded',
        });
      }

      const isFallbackAttempt = activeModel !== requestedModel;
      if (isFallbackAttempt) {
        console.warn(
          `[Gemini] FALLBACK_MODEL task=${task} requested=${requestedModel} -> fallback=${activeModel} reason=${lastFallbackReason || 'transient error'}`
        );
      }

      // Give planner_chat larger per-attempt budget (up to 24-28s) so full itinerary analysis/revise never hits 12s timeout!
      const isPlannerChat = task === 'planner_chat';
      const modelsLeft = candidates.length - i;
      const perAttemptMs = nextModel
        ? (isPlannerChat && remainingMs >= 30000
          ? Math.min(24000, Math.max(12000, remainingMs - 14000))
          : (remainingMs >= 20000
            ? Math.min(13000, Math.max(8000, remainingMs - 10000))
            : Math.max(2, Math.floor(remainingMs / modelsLeft))))
        : Math.min(remainingMs, isPlannerChat ? 28000 : 18000);
      const attemptSignal = AbortSignal.timeout(Math.max(1, perAttemptMs));
      const generationConfig = buildGenerationConfig(activeModel, schema, maxOutputTokens, isPlannerChat, temperature);

      await usageTracker.recordAttempt(activeModel);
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
        await usageTracker.recordError(activeModel, { is429: false });
        if (err instanceof TravelAiError) throw err;
        const leftMs = deadline - Date.now();
        if (attemptSignal.aborted) {
          const timeoutReason = `Timeout after ${Math.round(perAttemptMs)}ms`;
          lastFallbackReason = timeoutReason;
          if (fullChatChain.length > 1) {
            await cooldowns.record(activeModel, {
              scope: 'transient_timeout',
              reasonTag: 'chat_attempt_timeout',
              waitMs: 60000,
              blockedUntil: now() + 60000,
            });
          }
          lastError = new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
            task, requestedModel, model: activeModel, reason: timeoutReason,
          });
          if (nextModel && leftMs >= minChatRemainingMs) {
            console.warn(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} model=${activeModel} -> switching to ${nextModel}`);
            continue;
          }
          console.error(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} model=${activeModel} elapsedMs=${Math.max(0, now() - startedAt)}`);
          throw lastError;
        }
        const netMsg = sanitizeLogText(err?.message || 'NetworkError', key);
        lastFallbackReason = netMsg;
        console.error(`[Gemini] NETWORK_ERROR task=${task} requested=${requestedModel} model=${activeModel} reason=${netMsg}`);
        lastError = new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.', {
          task, requestedModel, model: activeModel, reason: netMsg,
        });
        if (nextModel && leftMs >= minChatRemainingMs) {
          continue;
        }
        throw lastError;
      }

      if (!response.ok) {
        await usageTracker.recordError(activeModel, { is429: response.status === 429 });
      }
      const safeMsg = sanitizeLogText(payload?.error?.message || payload?.error?.status || `HTTP ${response.status}`, key);

      if (response.status === 429) {
        const priorStrikes = await cooldowns.getRecentStrikes(activeModel, SHORT_TERM_STRIKE_WINDOW_MS);
        const classification = classifyQuota429(response, payload, now(), { priorStrikes, multiModel: fullChatChain.length > 1 });
        if (classification.blockedUntil) {
          await cooldowns.record(activeModel, { ...classification, lastError: safeMsg });
        } else if (fullChatChain.length > 1) {
          await cooldowns.record(activeModel, {
            scope: 'short_term',
            reasonTag: 'chat_429_short_cooldown',
            waitMs: 60000,
            blockedUntil: now() + 60000,
            lastError: safeMsg,
          });
        }
        lastFallbackReason = `HTTP 429 (${classification.reasonTag})`;
        lastError = new TravelAiError('AI_QUOTA', 429, 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.', {
          task, requestedModel, model: activeModel, httpStatus: 429, reason: safeMsg,
        });
        if (nextModel && (deadline - Date.now()) >= minChatRemainingMs) {
          console.warn(`[Gemini] CHAT_SWITCH task=${task} from=${activeModel} to=${nextModel} reason=429(${classification.reasonTag})`);
          continue;
        }
        console.error(`[Gemini] QUOTA_EXCEEDED task=${task} requested=${requestedModel} model=${activeModel} status=429 reason=${safeMsg}`);
        throw lastError;
      }
      if ([401, 403].includes(response.status) || payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) {
        console.error(`[Gemini] AUTH_REJECTED task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} reason=${safeMsg}`);
        throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.', {
          task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg,
        });
      }
      if (response.status === 404) {
        console.error(`[Gemini] MODEL_UNAVAILABLE task=${task} requested=${requestedModel} model=${activeModel} status=404 reason=${safeMsg}`);
        if (i === 0 && activeModel === requestedModel) {
          throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, `Mô hình Gemini (${activeModel}) chưa khả dụng cho dự án.`, {
            task, requestedModel, model: activeModel, httpStatus: 404, reason: safeMsg,
          });
        }
        await cooldowns.record(activeModel, {
          scope: 'model_404',
          reasonTag: 'http_404_not_found',
          waitMs: MAX_SHORT_TERM_COOLDOWN_MS,
          blockedUntil: now() + MAX_SHORT_TERM_COOLDOWN_MS,
        });
        lastFallbackReason = 'HTTP 404';
        continue;
      }
      if (!response.ok) {
        lastFallbackReason = `HTTP ${response.status}: ${safeMsg}`;
        if ([500, 502, 503, 504].includes(response.status)) {
          if (response.status === 503 && fullChatChain.length > 1) {
            await cooldowns.record(activeModel, {
              scope: 'transient_503',
              reasonTag: 'chat_503_high_demand',
              waitMs: 75000,
              blockedUntil: now() + 75000,
            });
          }
          console.warn(`[Gemini] TRANSIENT_ERROR task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} reason=${safeMsg}`);
          lastError = new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini đang quá tải tạm thời. Bạn có thể thử lại sau ít giây.', {
            task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg,
          });
          if (nextModel && (deadline - Date.now()) >= minChatRemainingMs) {
            continue;
          }
          throw lastError;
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
        if (nextModel && (deadline - Date.now()) >= minChatRemainingMs) {
          lastFallbackReason = `finish_${candidate.finishReason}`;
          continue;
        }
        throw invalidModelOutput();
      }

      const output = candidate?.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
        .map(part => part.text).join('');
      try {
        const parsed = JSON.parse(stripJsonFences(output));
        await cooldowns.recordSuccess(activeModel);
        await usageTracker.recordSuccess(activeModel, payload?.usageMetadata);
        const usage = payload?.usageMetadata;
        const usageNote = usage ? ` outTokens=${usage.candidatesTokenCount ?? '?'} thoughtTokens=${usage.thoughtsTokenCount ?? 0}` : '';
        console.info(
          `[Gemini] OK task=${task} requested=${requestedModel} served=${activeModel} fallback=${isFallbackAttempt} status=200 durationMs=${Math.max(0, now() - startedAt)}${usageNote}`
        );
        return parsed;
      } catch {
        console.warn(`[Gemini] INVALID_JSON task=${task} requested=${requestedModel} model=${activeModel} outputLen=${output ? output.length : 0}`);
        if (nextModel && (deadline - Date.now()) >= minChatRemainingMs) {
          lastFallbackReason = 'malformed_json';
          continue;
        }
        throw invalidModelOutput();
      }
    }

    throw lastError || new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.');
  }

  const generationPool = () => selectPoolForTask('planner_generate');
  return {
    assertConfigured,
    generateJson,
    getPlannerCooldowns: async () => await generationPool().activeCooldowns.snapshot(),
    clearPlannerCooldowns: async (modelId) => await generationPool().activeCooldowns.clear(modelId),
    getPlannerEditCooldowns: async () => await plannerEditCooldowns.snapshot(),
    clearPlannerEditCooldowns: async (modelId) => await plannerEditCooldowns.clear(modelId),
    getModelUsage: async (dateKey) => await generationPool().activeUsageTracker.snapshot(dateKey),
    getPlannerEditUsage: async (dateKey) => await plannerEditUsage.snapshot(dateKey),
    getAiRuntimeStatus: async () => ({
      usage: await generationPool().activeUsageTracker.snapshot(),
      cooldowns: await generationPool().activeCooldowns.snapshot(),
      hasDedicatedPlannerKey: generationPool().poolName !== 'default',
      plannerEditUsage: await plannerEditUsage.snapshot(),
      plannerEditCooldowns: await plannerEditCooldowns.snapshot(),
      hasDedicatedPlannerEditKey: Boolean(getPlannerEditKey() && getPlannerEditKey() !== getKey()),
      models: {
        chat: resolveChatModelChain(),
        planner: resolvePlannerModelChain(),
        plannerEdit: resolvePlannerEditModelChain(),
      },
    }),
  };
}

const geminiProvider = createGeminiProvider({
  apiKey: () => resolveGeminiApiKey(),
  plannerApiKey: () => resolvePlannerApiKey(),
  plannerEditApiKey: () => resolvePlannerEditApiKey(),
  model: () => resolveChatModel(),
  fallbackModels: () => resolveChatFallbackModels(),
  fetcher: (...args) => globalThis.fetch(...args),
  persistCooldowns: true,
  persistUsage: true,
});

module.exports = {
  DEFAULT_MODEL,
  FALLBACK_MODELS,
  TravelAiError,
  invalidModelOutput,
  resolveChatModel,
  resolveChatFallbackModels,
  resolveChatModelChain,
  resolvePlannerModel,
  resolvePlannerFallbackModels,
  resolvePlannerModelChain,
  resolveGeminiApiKey,
  resolvePlannerApiKey,
  resolvePlannerEditApiKey,
  resolvePlannerEditModel,
  resolvePlannerEditFallbackModels,
  resolvePlannerEditModelChain,
  classifyQuota429,
  parseRetryAfterMs,
  nextMidnightPacificMs,
  pacificDateKey,
  parseDailyLimitsEnv,
  createModelCooldownStore,
  createModelUsageStore,
  createGeminiProvider,
  geminiProvider,
};
