'use strict';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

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

function createGeminiProvider({ apiKey, model = DEFAULT_MODEL, fetcher = globalThis.fetch, timeoutMs = 40000 } = {}) {
  const key = apiKey?.trim();
  const modelId = model.trim().replace(/^models\//, '');

  function assertConfigured() {
    if (!key) throw new TravelAiError('AI_NOT_CONFIGURED', 503, 'Trợ lý AI chưa được cấu hình khóa Gemini.');
    if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]{0,100}$/.test(modelId)) {
      throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Tên mô hình Gemini đang cấu hình không hợp lệ.');
    }
  }

  async function generateJson({ system, input, schema, maxOutputTokens }) {
    assertConfigured();
    const signal = AbortSignal.timeout(timeoutMs);
    let response;
    let payload;
    try {
      response = await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: JSON.stringify(input) }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseJsonSchema: schema,
            maxOutputTokens,
          },
        }),
      });
      payload = await response.json().catch(error => {
        if (signal.aborted) throw error;
        return null;
      });
    } catch {
      if (signal.aborted) throw new TravelAiError('AI_TIMEOUT', 504, 'Gemini phản hồi quá thời gian. Bạn có thể thử lại.');
      throw new TravelAiError('AI_UNAVAILABLE', 503, 'Hiện chưa kết nối được với Gemini. Bạn có thể thử lại.');
    }

    if (response.status === 429) {
      throw new TravelAiError('AI_QUOTA', 429, 'Gemini đang giới hạn lượt sử dụng hoặc đã hết hạn mức. Vui lòng thử lại sau.');
    }
    if ([401, 403].includes(response.status) || payload?.error?.details?.some?.(item => item?.reason === 'API_KEY_INVALID')) {
      throw new TravelAiError('AI_INVALID_KEY', 503, 'Gemini từ chối khóa hoặc quyền truy cập của dự án.');
    }
    if (response.status === 404) {
      throw new TravelAiError('AI_MODEL_UNAVAILABLE', 503, 'Mô hình Gemini đang cấu hình chưa khả dụng cho dự án.');
    }
    if (!response.ok) {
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
      return JSON.parse(output);
    } catch {
      throw invalidModelOutput();
    }
  }

  return { assertConfigured, generateJson };
}

const geminiProvider = createGeminiProvider({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
});

module.exports = { TravelAiError, invalidModelOutput, createGeminiProvider, geminiProvider };
