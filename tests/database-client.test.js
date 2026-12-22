'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const database = require('../database/db');

test('Select Turso on Render and SQLite locally without opening a network connection', t => {
  const env = process.env;
  t.after(() => { process.env = env; });
  process.env = { ...env, TURSO_DATABASE_URL: '', TRAVEL_TRIP_DB_PATH: '' };
  assert.equal(database.getDatabaseTarget().url, 'file:database/travelmate.db');
  assert.equal(database.isRemoteTurso(), false);

  process.env.TURSO_DATABASE_URL = 'libsql://example.invalid';
  process.env.TURSO_AUTH_TOKEN = 'test-token';
  const target = database.getDatabaseTarget();
  assert.equal(database.isRemoteTurso(), true);
  assert.equal(target.url, process.env.TURSO_DATABASE_URL);
  assert.equal(target.authToken, process.env.TURSO_AUTH_TOKEN);
});

test('libSQL returns numeric IDs and rolls back nested writes on failure', async t => {
  const db = database.openLocalDatabase(':memory:');
  t.after(() => db.close());
  await db.exec('CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT UNIQUE)');
  const result = await db.run('INSERT INTO items(name) VALUES (@name)', { name: 'one' });
  assert.equal(result.lastInsertRowid, 1);
  assert.equal(result.changes, 1);
  await assert.rejects(db.transaction(async () => {
    await db.transaction(async () => {
      await db.run('INSERT INTO items(name) VALUES (?)', 'two');
    })();
    await db.run('INSERT INTO items(name) VALUES (?)', 'one');
  })(), /UNIQUE/);
  assert.deepEqual(await db.all('SELECT * FROM items'), [{ id: 1, name: 'one' }]);
});
