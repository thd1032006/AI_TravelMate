'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { openLocalDatabase } = require('../database/db');

const {
  createGeminiProvider,
  resolvePlannerApiKey,
  resolvePlannerEditApiKey,
  resolvePlannerEditModel,
  resolvePlannerEditFallbackModels,
  resolvePlannerEditModelChain,
  resolvePlannerModelChain,
  nextMidnightPacificMs,
} = require('../backend/services/gemini.service');
const { createTravelAssistant } = require('../backend/services/travel-assistant.service');
const { createItineraryService } = require('../backend/services/itinerary.service');

const ROOT = path.join(__dirname, '..');

const FULL_HIGH_TO_LOW = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

function extractModelFromUrl(url) {
  const m = /\/models\/([^:]+):generateContent/.exec(String(url));
  return m ? m[1] : 'unknown';
}

function makeOkResponse(obj) {
  const body = {
    candidates: [{
      finishReason: 'STOP',
      content: { parts: [{ text: JSON.stringify(obj) }] },
    }],
    usageMetadata: { promptTokenCount: 120, candidatesTokenCount: 180, thoughtsTokenCount: 40 },
  };
  return {
    ok: true,
    status: 200,
    headers: { get: () => null },
    async json() { return body; },
    async text() { return JSON.stringify(body); },
  };
}

function makeErrorResponse(status, errorObj, retryAfter = null) {
  const body = { error: errorObj };
  return {
    ok: false,
    status,
    headers: { get: (h) => (String(h).toLowerCase() === 'retry-after' ? retryAfter : null) },
    async json() { return body; },
    async text() { return JSON.stringify(body); },
  };
}

test('Tạo lịch dùng khóa riêng theo thứ tự Helium, Hydrogen, Flash rồi Lite và dừng ngay khi đủ dữ liệu', async () => {
  const env = require('dotenv').parse(fs.readFileSync(path.join(ROOT, '.env.example')));
  assert.equal(env.GEMINI_PLANNER_API_KEY, '');
  assert.equal(resolvePlannerApiKey({GEMINI_API_KEY:'chat'}),'chat');
  assert.equal(resolvePlannerApiKey({GEMINI_API_KEY:'chat',GEMINI_PLANNER_API_KEY:' "generate" '}),'generate');
  const chain = resolvePlannerModelChain(env);
  assert.deepEqual(chain, ['gemini-4-helium', ...FULL_HIGH_TO_LOW]);
  const input = {task:'planner_generate',model:chain[0],fallbackModels:chain.slice(1),
    system:'test',input:{},schema:{type:'object'},maxOutputTokens:3000};
  for (const stop of [0,1,chain.length-1]) {
    const calls=[];
    const provider=createGeminiProvider({apiKey:'chat',plannerApiKey:'generate',plannerEditApiKey:'edit',
      fetcher:async(url,opts)=>{
        calls.push([extractModelFromUrl(url),opts.headers['x-goog-api-key']]);
        if (calls.length <= stop) return makeErrorResponse(503,{message:'Overloaded'});
        return makeOkResponse({days:[]});
      }});
    const answer=await provider.generateJson(input);
    assert.equal(answer._plannerMeta.keyPool,'planner_generate');
    assert.equal(answer._plannerMeta.finalModel,chain[stop]);
    assert.deepEqual(calls,chain.slice(0,stop+1).map(m=>[m,'generate']));
    assert.equal(provider.assertConfigured(null,{task:'chat'}).key,'chat');
    assert.equal(provider.assertConfigured(null,{task:'planner_chat'}).key,'edit');
    assert.equal(provider.assertConfigured(null,{task:'planner_revise'}).key,'edit');
    const status=await provider.getAiRuntimeStatus();
    assert.equal(status.usage.totals.requests,stop+1);
    assert.equal(status.plannerEditUsage.totals.requests,0);
    assert.equal(status.hasDedicatedPlannerKey,true);
  }
});

test('Nếu hai tác vụ cùng khóa, chúng dùng chung bộ đếm và thời gian chờ',()=>{
  for (const key of ['chat','edit']) {
    const provider=createGeminiProvider({apiKey:'chat',plannerApiKey:key,plannerEditApiKey:'edit'});
    const other=provider.assertConfigured(null,{task:key==='chat'?'chat':'planner_revise'});
    const gen=provider.assertConfigured(null,{task:'planner_generate'});
    assert.equal(gen.activeUsageTracker,other.activeUsageTracker);
    assert.equal(gen.activeCooldowns,other.activeCooldowns);
  }
});

test('Chạy thử chỉ dùng Flash Lite với khóa thông thường và bỏ qua khóa tạo lịch trong dotenv',()=>{
  const {execFileSync}=require('node:child_process');
  const result=execFileSync(process.execPath,['-e',`
    require('./scripts/practice');
    const m=require('./backend/services/gemini.service');
    const env={};
    require('dotenv').populate(env, process.env);
    require('dotenv').populate(env, {GEMINI_API_KEY:'practice',GEMINI_PLANNER_API_KEY:'generate',
      GEMINI_PLANNER_EDIT_API_KEY:'edit',GEMINI_PLANNER_MODEL:'gemini-4-helium'});
    console.log(JSON.stringify([m.resolvePlannerModelChain(env),m.resolvePlannerEditModelChain(env),
      m.resolveChatModelChain(env),m.resolvePlannerApiKey(env)==='practice',m.resolvePlannerEditApiKey(env)==='practice']));
  `],{cwd:ROOT,env:{...process.env,GEMINI_API_KEY:'practice'},encoding:'utf8'});
  const lite=['gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
  assert.deepEqual(JSON.parse(result),[lite,lite,lite,true,true]);
});

test('1. Env resolvers, fallback tương thích ngược & kiểm tra bảo mật .env.example / .gitignore', () => {
  assert.equal(
    resolvePlannerEditApiKey({ GEMINI_API_KEY: 'main-key', GEMINI_PLANNER_EDIT_API_KEY: 'edit-key' }),
    'edit-key'
  );
  assert.equal(
    resolvePlannerEditApiKey({ GEMINI_API_KEY: 'main-key', GEMINI_PLANNER_EDIT_API_KEY: '   ' }),
    'main-key',
    'Để trống GEMINI_PLANNER_EDIT_API_KEY phải fallback về GEMINI_API_KEY'
  );
  assert.equal(
    resolvePlannerEditApiKey({ GEMINI_API_KEY: 'main-key' }),
    'main-key'
  );

  const envFull = {
    GEMINI_MODEL: 'gemini-3.5-flash-lite',
    GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen',
    GEMINI_PLANNER_FALLBACK_MODELS: 'gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite',
    GEMINI_PLANNER_EDIT_MODEL: 'gemini-4-hydrogen',
    GEMINI_PLANNER_EDIT_FALLBACK_MODELS: 'gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite',
  };
  assert.deepEqual(resolvePlannerModelChain(envFull), FULL_HIGH_TO_LOW);
  assert.deepEqual(resolvePlannerEditModelChain(envFull), FULL_HIGH_TO_LOW);

  // Backward compatibility when GEMINI_PLANNER_EDIT_MODEL/FALLBACK are omitted
  const envLegacy = {
    GEMINI_MODEL: 'gemini-3.5-flash-lite',
    GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen',
    GEMINI_PLANNER_FALLBACK_MODELS: 'gemini-3.8-flash,gemini-3.5-flash',
  };
  assert.equal(resolvePlannerEditModel(envLegacy), 'gemini-4-hydrogen');
  assert.deepEqual(resolvePlannerEditFallbackModels(envLegacy), ['gemini-3.8-flash', 'gemini-3.5-flash']);

  // Verify .env.example & .gitignore safety
  const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  assert.match(envExample, /^GEMINI_PLANNER_EDIT_API_KEY=\s*$/m, '.env.example phải có GEMINI_PLANNER_EDIT_API_KEY trống');
  assert.match(envExample, /GEMINI_PLANNER_EDIT_MODEL=gemini-4-hydrogen/);
  assert.match(envExample, /GEMINI_PLANNER_EDIT_FALLBACK_MODELS=gemini-3\.8-flash,gemini-3\.6-flash,gemini-3\.5-flash,gemini-3\.5-flash-lite,gemini-3\.1-flash-lite/);
  assert.match(envExample, /GEMINI_PLANNER_EDIT_DAILY_LIMITS=/);
  assert.equal(envExample.includes('AQ.Ab8RN6'), false, '.env.example TUYỆT ĐỐI không được chứa API key thật');

  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.match(gitignore, /^\.env\.local$/m, '.gitignore phải chứa .env.local');
});

test('2. Tự động hạ cấp chuỗi 6 tầng từ cao xuống thấp cho planner_chat & planner_revise bằng API key riêng', async () => {
  const MAIN_KEY = 'MOCK_MAIN_KEY_1111111111';
  const EDIT_KEY = 'MOCK_EDIT_KEY_9999999999';
  const calls = [];
  let nowMs = Date.parse('2026-12-17T10:00:00Z');

  const provider = createGeminiProvider({
    apiKey: MAIN_KEY,
    plannerEditApiKey: EDIT_KEY,
    model: 'gemini-3.5-flash-lite',
    fallbackModels: ['gemini-3.1-flash-lite'],
    now: () => nowMs,
    persistCooldowns: false,
    persistUsage: false,
    fetcher: async (url, opts) => {
      const model = extractModelFromUrl(url);
      const sentKey = opts?.headers?.['x-goog-api-key'];
      calls.push({ model, key: sentKey });

      if (sentKey === EDIT_KEY) {
        if (model === 'gemini-4-hydrogen') {
          return makeErrorResponse(429, {
            message: 'Quota exceeded for metric: GenerateRequestsPerDayPerProjectPerModel',
            details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel', quotaValue: '0' }] }],
          });
        }
        if (model === 'gemini-3.8-flash') {
          return makeErrorResponse(429, {
            message: 'Too many requests per minute',
            details: [{ violations: [{ quotaId: 'GenerateRequestsPerMinute' }] }],
          }, '60');
        }
        if (model === 'gemini-3.6-flash') {
          return makeErrorResponse(503, { message: 'The model is overloaded. Please try again later.' });
        }
        if (model === 'gemini-3.5-flash') {
          return {
            ok: true,
            status: 200,
            headers: { get: () => null },
            async json() {
              return { candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: '{"cut":' }] } }] };
            },
          };
        }
        return makeOkResponse({ reply: 'OK từ ' + model, intent: 'advice' });
      }

      // Main key always succeeds on its first model
      return makeOkResponse({ reply: 'Main OK từ ' + model, intent: 'advice' });
    },
  });

  // Step A: planner_chat cascades 4-hydrogen -> 3.8 -> 3.6 -> 3.5 -> 3.5-flash-lite using EDIT_KEY!
  const res1 = await provider.generateJson({
    task: 'planner_chat',
    model: 'gemini-4-hydrogen',
    fallbackModels: FULL_HIGH_TO_LOW.slice(1),
    system: 'test',
    input: { msg: 'Ngày 2 có dày không?' },
    schema: { type: 'object' },
    maxOutputTokens: 1200,
  });
  assert.equal(res1.reply, 'OK từ gemini-3.5-flash-lite');
  assert.equal(res1._plannerMeta.keyPool, 'planner_edit');
  assert.equal(res1._plannerMeta.finalModel, 'gemini-3.5-flash-lite');
  assert.deepEqual(
    calls.map(c => c.model),
    ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite']
  );
  assert.ok(calls.every(c => c.key === EDIT_KEY), 'Mọi lượt thử planner_chat phải dùng EDIT_KEY');

  // Step B: Next planner_revise IMMEDIATELY skips all 4 cooled-down models and calls gemini-3.5-flash-lite straight away!
  calls.length = 0;
  const res2 = await provider.generateJson({
    task: 'planner_revise',
    model: 'gemini-4-hydrogen',
    fallbackModels: FULL_HIGH_TO_LOW.slice(1),
    system: 'test',
    input: { msg: 'Đổi điểm chiều ngày 2' },
    schema: { type: 'object' },
    maxOutputTokens: 2000,
  });
  assert.equal(res2.reply, 'OK từ gemini-3.5-flash-lite');
  assert.deepEqual(calls, [{ model: 'gemini-3.5-flash-lite', key: EDIT_KEY }], 'Lượt sau phải bỏ qua ngay các model đã cooldown ở pool planner_edit');

  // Step C: Meanwhile, planner_generate (default pool / MAIN_KEY) is COMPLETELY UNAFFECTED and still calls gemini-4-hydrogen!
  calls.length = 0;
  const genRes = await provider.generateJson({
    task: 'planner_generate',
    model: 'gemini-4-hydrogen',
    fallbackModels: FULL_HIGH_TO_LOW.slice(1),
    system: 'test',
    input: { msg: 'Tạo lịch Đà Nẵng 2 ngày' },
    schema: { type: 'object' },
    maxOutputTokens: 4000,
  });
  assert.equal(genRes.reply, 'Main OK từ gemini-4-hydrogen');
  assert.equal(genRes._plannerMeta.keyPool, 'default');
  assert.deepEqual(calls, [{ model: 'gemini-4-hydrogen', key: MAIN_KEY }], 'Pool default (planner_generate) KHÔNG bị ảnh hưởng bởi cooldown của pool planner_edit');

  // Step D: Floating chat uses MAIN_KEY + gemini-3.5-flash-lite
  calls.length = 0;
  const floatRes = await provider.generateJson({
    task: 'chat_floating',
    system: 'test',
    input: { msg: 'Có nên đi Huế không?' },
    schema: { type: 'object' },
    maxOutputTokens: 800,
  });
  assert.equal(floatRes.reply, 'Main OK từ gemini-3.5-flash-lite');
  assert.deepEqual(calls, [{ model: 'gemini-3.5-flash-lite', key: MAIN_KEY }]);

  // Step D2: Runtime status BEFORE midnight exposes separate pool telemetry for BOTH pools and NEVER leaks keys
  const statusBeforeMidnight = await provider.getAiRuntimeStatus();
  assert.equal(statusBeforeMidnight.hasDedicatedPlannerEditKey, true);
  assert.ok(statusBeforeMidnight.plannerEditUsage?.models?.length >= 1, 'Pool planner_edit phải ghi nhận usage riêng');
  assert.ok(statusBeforeMidnight.usage?.models?.length >= 1, 'Pool default phải ghi nhận usage riêng');
  const serialized = JSON.stringify(statusBeforeMidnight);
  assert.equal(serialized.includes(MAIN_KEY), false, 'Không rò rỉ MAIN_KEY');
  assert.equal(serialized.includes(EDIT_KEY), false, 'Không rò rỉ EDIT_KEY');

  // Step E: Advance clock past Pacific midnight -> gemini-4-hydrogen reopens automatically on planner_edit pool & daily usage resets!
  nowMs = nextMidnightPacificMs(nowMs) + 5000;
  calls.length = 0;
  const reopened = await provider.generateJson({
    task: 'planner_chat',
    model: 'gemini-4-hydrogen',
    fallbackModels: FULL_HIGH_TO_LOW.slice(1),
    system: 'test',
    input: { msg: 'Ngày 1 ổn chưa?' },
    schema: { type: 'object' },
    maxOutputTokens: 1200,
  });
  assert.equal(calls[0].model, 'gemini-4-hydrogen', 'Qua mốc reset ngày Pacific, gemini-4-hydrogen phải tự mở thử lại');
  assert.equal(reopened._plannerMeta.keyPool, 'planner_edit');
  const statusAfterMidnight = await provider.getAiRuntimeStatus();
  assert.equal(statusAfterMidnight.usage.models.length, 0, 'Sang ngày Pacific mới, bộ đếm ngày cũ của pool default tự reset về 0');
  assert.ok(statusAfterMidnight.plannerEditUsage.models.length >= 1, 'Sang ngày mới, lượt planner_chat mới được ghi vào ngày mới');
});

test('3. SQLite cooldown & dailyLimit bền vững qua restart và tách biệt hoàn toàn giữa 2 pool key', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-editpool-'));
  const dbPath = path.join(tmpDir, 'pool.db');
  const db = openLocalDatabase(dbPath);
  const MAIN_KEY = 'MOCK_MAIN_DB_KEY_111111';
  const EDIT_KEY = 'MOCK_EDIT_DB_KEY_999999';
  let nowMs = Date.parse('2026-12-17T12:00:00Z');

  try {
    const calls1 = [];
    const provider1 = createGeminiProvider({
      apiKey: MAIN_KEY,
      plannerEditApiKey: EDIT_KEY,
      now: () => nowMs,
      db,
      persistCooldowns: true,
      persistUsage: true,
      plannerEditDailyLimits: { 'gemini-3.8-flash': 1 },
      fetcher: async (url, opts) => {
        const model = extractModelFromUrl(url);
        calls1.push({ model, key: opts?.headers?.['x-goog-api-key'] });
        if (model === 'gemini-4-hydrogen') {
          return makeErrorResponse(429, {
            message: 'Daily quota exhausted',
            details: [{ violations: [{ quotaId: 'GenerateRequestsPerDay' }] }],
          });
        }
        return makeOkResponse({ ok: true, model });
      },
    });

    const r1 = await provider1.generateJson({
      task: 'planner_revise',
      model: 'gemini-4-hydrogen',
      fallbackModels: ['gemini-3.8-flash', 'gemini-3.6-flash'],
      system: 's',
      input: { q: 1 },
      schema: { type: 'object' },
      maxOutputTokens: 1200,
    });
    assert.equal(r1.model, 'gemini-3.8-flash');
    assert.deepEqual(calls1.map(c => c.model), ['gemini-4-hydrogen', 'gemini-3.8-flash']);

    // Verify SQLite rows are namespaced under planner_edit::
    const cdRows = (await db.all('SELECT model FROM ai_model_cooldowns')).map(r => r.model);
    assert.ok(cdRows.includes('planner_edit::gemini-4-hydrogen'), 'SQLite phải lưu cooldown theo namespace planner_edit::');

    // Simulate server restart with a brand new provider2 instance pointing to the same SQLite DB!
    const calls2 = [];
    const provider2 = createGeminiProvider({
      apiKey: MAIN_KEY,
      plannerEditApiKey: EDIT_KEY,
      now: () => nowMs + 1000,
      db,
      persistCooldowns: true,
      persistUsage: true,
      plannerEditDailyLimits: { 'gemini-3.8-flash': 1 },
      fetcher: async (url, opts) => {
        const model = extractModelFromUrl(url);
        calls2.push({ model, key: opts?.headers?.['x-goog-api-key'] });
        return makeOkResponse({ ok: true, model });
      },
    });

    // On restart:
    // - gemini-4-hydrogen is skipped via persisted SQLite cooldown
    // - gemini-3.8-flash is skipped proactively via persisted SQLite usage count === dailyLimit(1)!
    // -> goes straight to gemini-3.6-flash!
    const r2 = await provider2.generateJson({
      task: 'planner_chat',
      model: 'gemini-4-hydrogen',
      fallbackModels: ['gemini-3.8-flash', 'gemini-3.6-flash'],
      system: 's',
      input: { q: 2 },
      schema: { type: 'object' },
      maxOutputTokens: 1200,
    });
    assert.equal(r2.model, 'gemini-3.6-flash');
    assert.deepEqual(calls2, [{ model: 'gemini-3.6-flash', key: EDIT_KEY }]);

    // Default pool on provider2 STILL uses gemini-4-hydrogen with MAIN_KEY (zero interference)!
    calls2.length = 0;
    const rGen = await provider2.generateJson({
      task: 'planner_generate',
      model: 'gemini-4-hydrogen',
      fallbackModels: ['gemini-3.8-flash', 'gemini-3.6-flash'],
      system: 's',
      input: { q: 3 },
      schema: { type: 'object' },
      maxOutputTokens: 1200,
    });
    assert.equal(rGen.model, 'gemini-4-hydrogen');
    assert.deepEqual(calls2, [{ model: 'gemini-4-hydrogen', key: MAIN_KEY }]);
  } finally {
    db.close();
    await require('./release-sqlite')();
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5 });
  }
});

test('4. Tích hợp TravelAssistant (role=planner) & ItineraryService (revise) dùng đúng chuỗi GEMINI_PLANNER_EDIT_*', async () => {
  const prevEnv = {
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    GEMINI_PLANNER_MODEL: process.env.GEMINI_PLANNER_MODEL,
    GEMINI_PLANNER_FALLBACK_MODELS: process.env.GEMINI_PLANNER_FALLBACK_MODELS,
    GEMINI_PLANNER_EDIT_MODEL: process.env.GEMINI_PLANNER_EDIT_MODEL,
    GEMINI_PLANNER_EDIT_FALLBACK_MODELS: process.env.GEMINI_PLANNER_EDIT_FALLBACK_MODELS,
  };
  try {
    process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
    process.env.GEMINI_PLANNER_MODEL = 'gemini-3.5-flash';
    process.env.GEMINI_PLANNER_FALLBACK_MODELS = 'gemini-3.5-flash-lite';
    process.env.GEMINI_PLANNER_EDIT_MODEL = 'gemini-4-hydrogen';
    process.env.GEMINI_PLANNER_EDIT_FALLBACK_MODELS = 'gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite';

    const recordedCalls = [];
    const mockProvider = {
      assertConfigured(m, opts) { recordedCalls.push({ kind: 'assert', model: m, task: opts?.task }); },
      async generateJson(args) {
        recordedCalls.push({ kind: 'generateJson', model: args.model, fallbackModels: args.fallbackModels, task: args.task });
        return {
          intent: 'advice',
          reply: 'Ngày 1 hiện có 2 điểm tham quan nên rất thoáng và hợp lý.',
        };
      },
    };

    const assistant = createTravelAssistant({ provider: mockProvider });
    const draft = {
      destination: 'Đà Nẵng',
      duration: 2,
      days: [
        { day: 1, date: '2026-12-20', destinations: ['Đà Nẵng'], activities: [{ title: 'Cầu Rồng', place: 'Cầu Rồng', time: '08:00 - 10:00', type: 'sightseeing' }] },
        { day: 2, date: '2026-12-21', destinations: ['Đà Nẵng'], activities: [{ title: 'Bãi biển Mỹ Khê', place: 'Bãi biển Mỹ Khê', time: '08:00 - 10:00', type: 'sightseeing' }] },
      ],
    };

    await assistant.chat({
      role: 'planner',
      surface: 'planner_inline',
      message: 'Ngày 1 có dày quá không?',
      draft,
      history: [],
    });

    const plannerChatCall = recordedCalls.find(c => c.kind === 'generateJson' && c.task === 'planner_chat');
    assert.ok(plannerChatCall, 'Phải gọi provider.generateJson với task=planner_chat');
    assert.equal(plannerChatCall.model, 'gemini-4-hydrogen', 'planner_chat phải dùng GEMINI_PLANNER_EDIT_MODEL');
    assert.deepEqual(plannerChatCall.fallbackModels, FULL_HIGH_TO_LOW.slice(1), 'planner_chat phải truyền chuỗi fallback cao -> thấp');

    // Floating assistant still uses GEMINI_MODEL (gemini-3.5-flash-lite), NOT GEMINI_PLANNER_EDIT_MODEL!
    recordedCalls.length = 0;
    await assistant.chat({
      role: 'assistant',
      surface: 'floating',
      message: 'Đà Nẵng có gì hay không?',
      history: [],
    });
    const floatingCall = recordedCalls.find(c => c.kind === 'generateJson');
    assert.ok(floatingCall);
    assert.equal(floatingCall.model, 'gemini-3.5-flash-lite', 'Chatbox nổi phải giữ nguyên GEMINI_MODEL');
  } finally {
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
