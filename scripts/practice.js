'use strict';

// The server loads .env.local without overriding existing process variables.
// Keep rehearsal calls on the normal key and Lite models for this process only.
process.env.GEMINI_PLANNER_API_KEY = '';
process.env.GEMINI_PLANNER_EDIT_API_KEY = '';
for (const prefix of ['GEMINI', 'GEMINI_PLANNER', 'GEMINI_PLANNER_EDIT']) {
  process.env[prefix + '_MODEL'] = 'gemini-3.5-flash-lite';
  const fallback = prefix === 'GEMINI' ? 'GEMINI_CHAT_FALLBACK_MODELS' : prefix + '_FALLBACK_MODELS';
  process.env[fallback] = 'gemini-3.1-flash-lite';
}
if (require.main === module) {
  console.log('Chạy thử với Flash Lite. Dùng npm start khi thuyết trình.');
  require('../server');
}
