'use strict';
/**
 * AI TravelMate - Database Connection & Manager
 * Sử dụng @libsql/client (tương thích Turso cloud và SQLite file cục bộ)
 */

const { createClient } = require('@libsql/client');
const { AsyncLocalStorage } = require('node:async_hooks');
const path = require('path');
const fs = require('fs');
const { migrateTripPlanner } = require('./migrate-trip-planner');
const { migrateAdminSchema } = require('./migrate-admin-2025');
const { migrateUpgrade2026 } = require('./migrate-upgrade-2026');

const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let rawClient = null;
let wrappedDb = null;
let activeDbLabel = '';
let activeIsTurso = false;

function resolveDbPath() {
  return process.env.TRAVEL_TRIP_DB_PATH
    ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
    : path.join(__dirname, 'travelmate.db');
}

function isRemoteTurso() {
  return Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL.trim());
}

function getDatabaseTarget() {
  const tursoUrl = process.env.TURSO_DATABASE_URL ? process.env.TURSO_DATABASE_URL.trim() : '';
  if (tursoUrl) {
    return {
      isTurso: true,
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN ? process.env.TURSO_AUTH_TOKEN.trim() : undefined,
      label: 'Turso',
    };
  }
  const activeDbPath = resolveDbPath();
  return {
    isTurso: false,
    url: process.env.TRAVEL_TRIP_DB_PATH ? localUrl(activeDbPath) : 'file:database/travelmate.db',
    authToken: undefined,
    label: activeDbPath,
  };
}

function normalizeValue(value) {
  if (value === undefined) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  return value;
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value) || value instanceof Uint8Array || value instanceof ArrayBuffer || Buffer.isBuffer(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function normalizeArgs(rawArgs, sql) {
  if (!rawArgs || rawArgs.length === 0) return [];
  if (rawArgs.length === 1 && Array.isArray(rawArgs[0])) {
    return rawArgs[0].map(normalizeValue);
  }
  if (rawArgs.length === 1 && isPlainObject(rawArgs[0])) {
    const out = {};
    // Do not send @hours when only @hours_json is bound. Remote libSQL
    // rejects extra names that the file driver silently accepts.
    const parameters = new Set(Array.from((sql || '').matchAll(/[@:$]([a-zA-Z_][a-zA-Z_0-9]*)/g), match => match[1]));
    for (const [k, v] of Object.entries(rawArgs[0])) {
      if (!sql || parameters.has(k)) out[k] = normalizeValue(v);
    }
    return out;
  }
  return rawArgs.map(normalizeValue);
}

function normalizeOutputValue(value) {
  if (typeof value === 'bigint') {
    const num = Number(value);
    return Number.isSafeInteger(num) ? num : value.toString();
  }
  if (value instanceof ArrayBuffer) {
    return Buffer.from(value);
  }
  if (ArrayBuffer.isView(value) && !Buffer.isBuffer(value)) {
    return Buffer.from(value.buffer, value.byteOffset, value.byteLength);
  }
  return value;
}

function rowToObject(columns, row) {
  if (!row) return undefined;
  const obj = {};
  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];
    obj[col] = normalizeOutputValue(row[col] !== undefined ? row[col] : row[i]);
  }
  return obj;
}

function localUrl(filename) {
  return 'file:' + filename.replace(/\\/g, '/').replaceAll('%', '%25').replaceAll('#', '%23').replaceAll('?', '%3F');
}

// Explicit file operations (backups, imports and test fixtures) stay local.
function openLocalDatabase(filename, { readonly = false, fileMustExist = false } = {}) {
  if ((readonly || fileMustExist) && !fs.existsSync(filename)) throw new Error('Missing database: ' + filename);
  const client = createClient({ url: localUrl(filename), concurrency: 1 });
  return createDbWrapper(client, false, readonly);
}

function createDbWrapper(client, isTurso, readonly = false) {
  const txStorage = new AsyncLocalStorage();
  const getExecutor = () => txStorage.getStore()?.tx || client;
  const ready = readonly ? client.execute('PRAGMA query_only = ON') : Promise.resolve();
  return {
    isTurso,
    rawClient: client,
    async backup(filename) {
      if (isTurso) throw new Error('Backup requires a local file');
      await ready;
      // VACUUM INTO creates a consistent snapshot without changing the source.
      if (readonly) await client.execute('PRAGMA query_only = OFF');
      try {
        await client.execute({ sql: 'VACUUM INTO ?', args: [filename] });
      } finally {
        if (readonly) await client.execute('PRAGMA query_only = ON');
      }
    },
    async execute(input) {
      await ready;
      const executor = getExecutor();
      if (typeof input === 'string') {
        return executor.execute(input);
      }
      return executor.execute({
        sql: input.sql,
        args: normalizeArgs(Array.isArray(input.args) ? input.args : input.args !== undefined ? [input.args] : [], input.sql),
      });
    },
    async get(sql, ...args) {
      const rs = await this.execute({ sql, args });
      return rowToObject(rs.columns, rs.rows[0]);
    },
    async all(sql, ...args) {
      const rs = await this.execute({ sql, args });
      return rs.rows.map(row => rowToObject(rs.columns, row));
    },
    async run(sql, ...args) {
      const rs = await this.execute({ sql, args });
      return { changes: rs.rowsAffected, lastInsertRowid: Number(rs.lastInsertRowid ?? 0) };
    },
    // Send independent writes together in one atomic libSQL batch.
    async batchWrites(build) {
      const statements = [];
      build((sql, ...args) => statements.push({ sql, args: normalizeArgs(args, sql) }));
      if (!statements.length) return;
      await ready;
      await getExecutor().batch(statements);
    },
    async exec(sql) {
      await ready;
      const executor = getExecutor();
      return executor.executeMultiple(sql);
    },
    async pragma(statement, options = {}) {
      const trimmed = String(statement || '').trim();
      if (!trimmed) return options.simple ? undefined : [];
      // Turso remote HTTP/libSQL manages journal_mode automatically
      if (isTurso && /^journal_mode\s*=/i.test(trimmed)) {
        return options.simple ? 'wal' : [{ journal_mode: 'wal' }];
      }
      await ready;
      const executor = getExecutor();
      const rs = await executor.execute(`PRAGMA ${trimmed}`);
      if (options && options.simple) {
        if (!rs.rows || rs.rows.length === 0) return undefined;
        return normalizeOutputValue(rs.rows[0][0]);
      }
      return (rs.rows || []).map((r) => rowToObject(rs.columns, r));
    },
    transaction(fn) {
      return async (...args) => {
        const existing = txStorage.getStore();
        if (existing && existing.tx) {
          // Reuse active transaction (avoid nested write deadlock)
          return fn(...args);
        }
        await ready;
        const tx = await client.transaction('write');
        try {
          const result = await txStorage.run({ tx }, async () => fn(...args));
          await tx.commit();
          return result;
        } catch (err) {
          try { await tx.rollback(); } catch {}
          throw err;
        } finally {
          try { tx.close(); } catch {}
        }
      };
    },
    close() {
      if (client === rawClient) return close();
      client.close();
    },
  };
}

/**
 * Khởi tạo kết nối database (Turso hoặc SQLite file cục bộ)
 */
function connect() {
  if (wrappedDb && rawClient) return wrappedDb;

  const target = getDatabaseTarget();
  rawClient = createClient({
    url: target.url,
    authToken: target.authToken,
    ...(!target.isTurso && { concurrency: 1 }),
  });
  activeIsTurso = target.isTurso;
  activeDbLabel = target.label;
  wrappedDb = createDbWrapper(rawClient, target.isTurso);

  console.log(`✅ Database đã kết nối (${activeIsTurso ? 'Turso' : 'SQLite Local'}): ${activeDbLabel}`);
  return wrappedDb;
}

async function initConnectionPragmas(dbInstance) {
  if (!dbInstance.isTurso) {
    try { await dbInstance.pragma('journal_mode = WAL'); } catch {}
  }
  try { await dbInstance.pragma('foreign_keys = ON'); } catch {}
}

async function ensureAiModelCooldownsTable(dbInstance) {
  await dbInstance.exec(`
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
    CREATE INDEX IF NOT EXISTS idx_ai_model_usage_date ON ai_model_usage(usage_date_pt);
  `);

  // Idempotent migration: widen trip_activities.type CHECK to allow 'specialty' and 'dac_san'
  try {
    const tbl = await dbInstance.get("SELECT sql FROM sqlite_master WHERE type='table' AND name='trip_activities'");
    if (tbl?.sql && !tbl.sql.includes("'specialty'")) {
      await dbInstance.pragma('foreign_keys = OFF');
      const migrateTx = dbInstance.transaction(async () => {
        await dbInstance.exec(`
          CREATE TABLE trip_activities_new (
            id             INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id        INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
            day_number     INTEGER NOT NULL DEFAULT 1,
            day_date       TEXT    DEFAULT NULL,
            time_slot      TEXT    DEFAULT NULL,
            place          TEXT    NOT NULL,
            description    TEXT    DEFAULT NULL,
            type           TEXT    DEFAULT 'sightseeing'
                           CHECK(type IN ('transport','accommodation','food','sightseeing',
                                          'adventure','culture','shopping','leisure','specialty','dac_san','other')),
            estimated_cost INTEGER NOT NULL DEFAULT 0,
            transport      TEXT    DEFAULT NULL,
            lat            REAL    DEFAULT NULL,
            lng            REAL    DEFAULT NULL,
            created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
          );
          INSERT INTO trip_activities_new SELECT * FROM trip_activities;
          DROP TABLE trip_activities;
          ALTER TABLE trip_activities_new RENAME TO trip_activities;
        `);
      });
      await migrateTx();
      await dbInstance.pragma('foreign_keys = ON');
    }
  } catch (err) {
    try { await dbInstance.pragma('foreign_keys = ON'); } catch {}
    console.warn('[DB] trip_activities specialty CHECK migration skipped:', err.message);
  }

  // Idempotent migration: email_otps table & users.email_verified column
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT    NOT NULL,
      purpose       TEXT    NOT NULL CHECK(purpose IN ('register', 'reset_password')),
      code_hash     TEXT    NOT NULL,
      attempts      INTEGER NOT NULL DEFAULT 0,
      max_attempts  INTEGER NOT NULL DEFAULT 5,
      ip_address    TEXT    DEFAULT NULL,
      expires_at    TEXT    NOT NULL,
      used_at       TEXT    DEFAULT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(email, purpose, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_email_otps_expires ON email_otps(expires_at);
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      email      TEXT    NOT NULL,
      otp_id     INTEGER DEFAULT NULL,
      token_hash TEXT    NOT NULL UNIQUE,
      expires_at TEXT    NOT NULL,
      used_at    TEXT    DEFAULT NULL,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_pwd_reset_tokens_lookup ON password_reset_tokens(email, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_pwd_reset_tokens_expires ON password_reset_tokens(expires_at);
  `);

  try {
    const userCols = (await dbInstance.all('PRAGMA table_info(users)')).map((c) => c.name);
    if (!userCols.includes('email_verified')) {
      await dbInstance.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0;');
    }
  } catch (err) {
    console.warn('[DB] users.email_verified migration skipped:', err.message);
  }

  // Idempotent migration: normalize existing users.email (strip hidden/zero-width spaces, trim, lowercase)
  try {
    const rows = await dbInstance.all('SELECT id, email FROM users');
    const updateStmt = 'UPDATE users SET email = ? WHERE id = ?';
    for (const row of rows) {
      const normalized = String(row.email || '')
        .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
        .trim()
        .toLowerCase();
      if (normalized && normalized !== row.email) {
        try {
          await dbInstance.run(updateStmt, normalized, row.id);
        } catch {
          // Safely skip if another row already owns the normalized email (UNIQUE constraint)
        }
      }
    }
  } catch (err) {
    console.warn('[DB] users.email normalization skipped:', err.message);
  }
}

/**
 * Khởi tạo schema (tạo bảng nếu chưa có)
 */
async function initSchema() {
  const dbInstance = connect();
  await initConnectionPragmas(dbInstance);

  if (!fs.existsSync(SCHEMA_PATH)) {
    console.error('❌ Không tìm thấy file schema.sql');
    return;
  }

  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  await dbInstance.exec(dbInstance.isTurso ? schema.replace(/^PRAGMA journal_mode = WAL;/mi, '') : schema);
  await require('./migrate-profile-2027')(dbInstance);
  await migrateTripPlanner(dbInstance);
  await migrateAdminSchema(dbInstance);
  await migrateUpgrade2026(dbInstance);
  await require('./migrate-tourism-types-2026').migrateTourismTypes2026(dbInstance);
  await require('./migrate-community').migrateCommunity(dbInstance);
  await require('./migrate-rbac-notifications-2026').migrateRbacNotifications2026(dbInstance);
  await ensureAiModelCooldownsTable(dbInstance);
  await require('./migrate-catalog-20261223').migrateCatalog(dbInstance);
  console.log('✅ Schema database đã được khởi tạo');
}

/**
 * Lấy instance database (singleton)
 */
function getDb() {
  if (!wrappedDb) connect();
  return wrappedDb;
}

/**
 * Đóng kết nối database
 */
async function close() {
  if (rawClient) {
    try {
      rawClient.close();
    } catch {}
    rawClient = null;
    wrappedDb = null;
    activeDbLabel = '';
    activeIsTurso = false;
    console.log('Database đã đóng kết nối.');
  }
}

module.exports = {
  openLocalDatabase,
  connect,
  initSchema,
  ensureAiModelCooldownsTable,
  getDb,
  close,
  isRemoteTurso,
  getDatabaseTarget,
};
