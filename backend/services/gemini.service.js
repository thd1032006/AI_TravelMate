'use strict';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash'];
const MAX_TRANSIENT_ROUNDS = 3;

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

function createGeminiProvider({ apiKey, model = DEFAULT_MODEL, fallbackModels = FALLBACK_MODELS, fetcher = globalThis.fetch, timeoutMs = 45000 } = {}) {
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
    if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]{0,100}$/.test(modelId)) {
      throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Tên mô hình Gemini đang cấu hình không hợp lệ.');
    }
    return { key, modelId };
  }

  async function generateJson({ system, input, schema, maxOutputTokens, model: requestModel, task = 'default', allowModelFallback, timeoutMs: requestTimeoutMs }) {
    const { key, modelId: requestedModel } = assertConfigured(requestModel);
    const effectiveTimeoutMs = Number.isFinite(requestTimeoutMs) && requestTimeoutMs > 0 ? requestTimeoutMs : timeoutMs;
    const deadline = Date.now() + effectiveTimeoutMs;
    const startedAt = Date.now();

    // Planner tasks stay pinned to their requested model so we never silently mask Hydrogen failures.
    // Chat tasks may use transient fallback models on HTTP 503/timeout, always logging explicitly when fallback happens.
    const isPlannerTask = String(task || '').startsWith('planner_');
    const enableFallback = allowModelFallback !== undefined ? Boolean(allowModelFallback) : !isPlannerTask;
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
            task, requestedModel, reason: 'Deadline exceeded'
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
          ? Math.max(Math.min(remainingMs, 18000), Math.min(remainingMs, Math.floor(remainingMs / Math.max(1, attemptsLeft))))
          : remainingMs;
        const attemptSignal = AbortSignal.timeout(Math.max(1, perAttemptMs));

        // Gemini 4 (e.g. gemini-4-hydrogen) is a thinking model whose thoughtsTokenCount counts against maxOutputTokens.
        // Reserve enough headroom so thinking tokens never truncate structured itinerary JSON.
        const effectiveMaxOutputTokens = /^gemini-4-/.test(activeModel) && Number.isFinite(maxOutputTokens)
          ? Math.min(32768, Math.max(maxOutputTokens, Math.round(maxOutputTokens * 2.5), 16384))
          : maxOutputTokens;

        const generationConfig = {
          responseMimeType: 'application/json',
          responseJsonSchema: schema,
          maxOutputTokens: effectiveMaxOutputTokens,
        };
        if (/^gemini-2\.5-/.test(activeModel)) {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
        } else if (/^gemini-4-/.test(activeModel)) {
          generationConfig.thinkingConfig = { thinkingBudget: 2048 };
        }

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
                task, requestedModel, model: activeModel, reason: timeoutReason
              });
              continue;
            }
            console.error(`[Gemini] TIMEOUT task=${task} requested=${requestedModel} model=${activeModel} elapsedMs=${Date.now() - startedAt}`);
            throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.', {
              task, requestedModel, model: activeModel, reason: timeoutReason
            });
          }
          const netMsg = sanitizeLogText(err?.message || 'NetworkError', key);
          lastFallbackReason = netMsg;
          console.error(`[Gemini] NETWORK_ERROR task=${task} requested=${requestedModel} model=${activeModel} reason=${netMsg}`);
          lastTransientError = new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.', {
            task, requestedModel, model: activeModel, reason: netMsg
          });
          if (i < candidates.length - 1) continue;
          sawTransient503 = true;
          continue;
        }

        const safeMsg = sanitizeLogText(payload?.error?.message || payload?.error?.status || `HTTP ${response.status}`, key);

        if (response.status === 429) {
          console.error(`[Gemini] QUOTA_EXCEEDED task=${task} requested=${requestedModel} model=${activeModel} status=429 reason=${safeMsg}`);
          throw new TravelAiError('AI_QUOTA', 429, 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.', {
            task, requestedModel, model: activeModel, httpStatus: 429, reason: safeMsg
          });
        }
        if ([401, 403].includes(response.status) || payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) {
          console.error(`[Gemini] AUTH_REJECTED task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} reason=${safeMsg}`);
          throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.', {
            task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg
          });
        }
        if (response.status === 404) {
          console.error(`[Gemini] MODEL_UNAVAILABLE task=${task} requested=${requestedModel} model=${activeModel} status=404 reason=${safeMsg}`);
          if (i === 0) {
            throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, `Mô hình Gemini (${activeModel}) chưa khả dụng cho dự án.`, {
              task, requestedModel, model: activeModel, httpStatus: 404, reason: safeMsg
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
              task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg
            });
            if (i < candidates.length - 1) continue;
            break;
          }
          console.error(`[Gemini] REQUEST_REJECTED task=${task} requested=${requestedModel} model=${activeModel} status=${response.status} reason=${safeMsg}`);
          throw new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.', {
            task, requestedModel, model: activeModel, httpStatus: response.status, reason: safeMsg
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

  return { assertConfigured, generateJson };
}

const geminiProvider = createGeminiProvider({
  apiKey: () => process.env.GEMINI_API_KEY,
  model: () => resolveChatModel(),
});

module.exports = {
  DEFAULT_MODEL,
  TravelAiError,
  invalidModelOutput,
  resolveChatModel,
  resolvePlannerModel,
  createGeminiProvider,
  geminiProvider,
};
