'use strict';

// On Windows, libSQL's native statements may hold a file handle until GC.
module.exports = async function releaseSqlite() {
  if (process.platform !== 'win32' || !global.gc) return;
  await new Promise(setImmediate);
  global.gc();
  await new Promise(setImmediate);
};
