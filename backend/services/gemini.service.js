'use strict';

const dns = require('node:dns');
try { dns.setDefaultResultOrder?.('ipv4first'); } catch { /* ignore unsupported runtime */ }

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-3.5-flash'];
const MAX_TRANSIENT_ROUNDS = 2;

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

function createGeminiProvider({ apiKey, model = DEFAULT_MODEL, fetcher = globalThis.fetch, timeoutMs = 75000 } = {}) {
  const key = apiKey?.trim();
  const modelId = model.trim().replace(/^models\//, '');
  const modelChain = [modelId, ...FALLBACK_MODELS.filter(m => m !== modelId)];

  function assertConfigured() {
    if (!key) throw new TravelAiError('AI_NOT_CONFIGURED', 503, 'Trợ lý AI chưa được cấu hình khóa Gemini.');
    if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]{0,100}$/.test(modelId)) {
      throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Tên mô hình Gemini đang cấu hình không hợp lệ.');
    }
  }

  async function generateJson({ system, input, schema, maxOutputTokens, temperature }) {
    assertConfigured();
    const deadline = Date.now() + timeoutMs;
    const candidates = modelChain;
    let lastTransientError = null;

    for (let round = 0; round < MAX_TRANSIENT_ROUNDS; round++) {
      let sawTransient503 = false;

      for (let i = 0; i < candidates.length; i++) {
        const remainingMs = deadline - Date.now();
        if (remainingMs <= 10) {
          throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.');
        }

        const activeModel = candidates[i];
        const attemptsLeft = (candidates.length - i) + (round === 0 ? 1 : 0);
        const perAttemptMs = i < candidates.length - 1
          ? Math.max(Math.min(remainingMs, 24000), Math.min(remainingMs, Math.floor(remainingMs / Math.max(1, attemptsLeft))))
          : remainingMs;
        const attemptSignal = AbortSignal.timeout(Math.max(1, perAttemptMs));

        const generationConfig = {
          responseMimeType: 'application/json',
          responseJsonSchema: schema,
          maxOutputTokens,
          ...(typeof temperature === 'number' && Number.isFinite(temperature) ? { temperature } : {}),
        };
        if (/^gemini-2\.5-/.test(activeModel)) {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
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
            if (Date.now() < deadline - 1500 && i < candidates.length - 1) {
              console.warn(`[Gemini] Model ${activeModel} timeout, trying fallback...`);
              lastTransientError = new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.');
              continue;
            }
            throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.');
          }
          const causeCode = err?.cause?.code || err?.cause?.message || '';
          console.error(`[Gemini] Fetch error (${activeModel}):`, err?.message || 'NetworkError', causeCode);
          lastTransientError = new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.');
          sawTransient503 = true;
          if (i < candidates.length - 1) {
            await wait(Math.min(350, Math.max(50, deadline - Date.now() - 1000))).catch(() => {});
            continue;
          }
          break;
        }

        if (response.status === 429) {
          throw new TravelAiError('AI_QUOTA', 429, 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.');
        }
        if ([401, 403].includes(response.status) || payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) {
          throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.');
        }
        if (response.status === 404) {
          if (i === 0) {
            throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Mô hình Gemini đang cấu hình chưa khả dụng cho dự án.');
          }
          continue;
        }
        if (!response.ok) {
          const safeMsg = payload?.error?.message || `HTTP ${response.status}`;
          console.warn(`[Gemini] Model ${activeModel} HTTP ${response.status}: ${safeMsg}`);
          if ([500, 502, 503, 504].includes(response.status)) {
            sawTransient503 = true;
            lastTransientError = new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini đang quá tải tạm thời. Bạn có thể thử lại sau ít giây.');
            if (i < candidates.length - 1) continue;
            break;
          }
          throw new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.');
        }

        const candidate = payload?.candidates?.[0];
        if (candidate?.finishReason === 'SAFETY' || payload?.promptFeedback?.blockReason) {
          throw new TravelAiError('AI_BLOCKED', 422, 'Gemini không thể trả lời nội dung này. Bạn có thể đổi cách hỏi.');
        }
        if (candidate?.finishReason && candidate.finishReason !== 'STOP') throw invalidModelOutput();

        const output = candidate?.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
          .map(part => part.text).join('');
        try {
          return JSON.parse(stripJsonFences(output));
        } catch {
          throw invalidModelOutput();
        }
      }

      if (!sawTransient503 || round >= MAX_TRANSIENT_ROUNDS - 1 || Date.now() >= deadline - 1200) {
        break;
      }
      try {
        await wait(Math.min(700, Math.max(50, deadline - Date.now() - 500)));
      } catch {
        break;
      }
    }

    throw lastTransientError || new TravelAiError('AI_UNAVAILABLE', 503, 'Gemini chưa xử lý được yêu cầu. Bạn có thể thử lại.');
  }

  return { assertConfigured, generateJson };
}

const geminiProvider = createGeminiProvider({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
});

module.exports = { TravelAiError, invalidModelOutput, createGeminiProvider, geminiProvider };
