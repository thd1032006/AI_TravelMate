'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

async function run() {
  const args = process.argv.slice(2);
  if (!args.length) throw Error('Thiếu bộ test');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'traveltrip-test-'));
  const file = path.join(dir,'qa.db');
  let server, stopped;
  try {
    const source = new Database(path.join(__dirname,'../database/travelmate.db'),{readonly:true,fileMustExist:true});
    try { await source.backup(file); } finally { source.close(); }
    const adminEmail = randomUUID()+'@example.test', password=randomUUID()+'Aa1!';
    const db=new Database(file);
    try {
      // This file is a new per-run backup. Preserve the destination catalogue, isolate all user content.
      db.pragma('foreign_keys=ON');
      db.exec('DELETE FROM users; DELETE FROM ai_chat_logs; DELETE FROM audit_logs');
      db.prepare("INSERT INTO users(name,email,password,is_active) VALUES(?,?,?,0)").run('Tài khoản mẫu đã khoá','demo@travelmate.vn',bcrypt.hashSync('demo123',8));
      const createAdmin=db.prepare("INSERT INTO users(name,email,password,role) VALUES(?,?,?,'admin')");
      const hashed=bcrypt.hashSync(password,8);
      createAdmin.run('Quản trị kiểm thử',adminEmail,hashed);
      createAdmin.run('Quản trị thứ hai','second-'+adminEmail,hashed);
    } finally { db.close(); }
    const env={...process.env, TRAVEL_TRIP_DB_PATH:file, TRAVEL_TRIP_HOST:'127.0.0.1', PORT:String(20000+Math.floor(Math.random()*20000)),
      TRAVEL_TEST_ADMIN:adminEmail, TRAVEL_TEST_PASSWORD:password, TRAVEL_TRIP_TEST_MOCK:'1',NODE_ENV:'production',
      MAIL_TRANSPORT: process.env.MAIL_TRANSPORT || 'memory',
      AUTH_REQUIRE_EMAIL_OTP: process.env.AUTH_REQUIRE_EMAIL_OTP !== undefined ? process.env.AUTH_REQUIRE_EMAIL_OTP : 'false'};
    const preload = process.env.TRAVEL_TEST_LIVE_PROVIDER === '1' ? [] : ['--require','./tests/travel-ai-mock.js'];
    server=spawn(process.execPath,[...preload,'server.js'],{env,stdio:['ignore','pipe','inherit'],windowsHide:true});
    stopped=once(server,'exit');
    const port=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Hết thời gian khởi động server test')),20000);
      server.stdout.on('data',chunk=>{const m=/http:\/\/localhost:(\d+)/.exec(String(chunk)); if(m){clearTimeout(timer);resolve(m[1]);}});
      server.once('exit',()=>{clearTimeout(timer);reject(Error('Server test đã dừng'));});
    });
    env.PORT=port;
    const child=spawn(process.execPath,args,{env,stdio:'inherit',windowsHide:true});
    const [code]=await once(child,'exit'); process.exitCode=code ?? 1;
  } finally {
    if(server && server.exitCode===null){server.kill();await stopped;}
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:150});
  }
}
run().catch(err=>{console.error(err);process.exitCode=1;});
