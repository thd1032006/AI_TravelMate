#!/usr/bin/env node
'use strict';
/**
 * scripts/create-admin.js
 * CLI command to create or promote a verified Admin user on the server.
 * Usage:
 *   node scripts/create-admin.js
 *   node scripts/create-admin.js --name="Trần Hải Đăng" --email="admin@traveltrip.vn" --password="..."
 *   npm run admin:create
 */

const readline = require('readline');
const { createAdminUser, validatePasswordStrength } = require('../backend/services/auth.service');

// Parse command line arguments
function parseArgs() {
  const args = {};
  process.argv.slice(2).forEach(arg => {
    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=');
      args[key] = value;
    }
  });
  return args;
}

function promptHidden(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const stdin = process.openStdin();
    process.stdin.on('data', (char) => {
      char = char + '';
      switch (char) {
        case '\n':
        case '\r':
        case '\u0004':
          stdin.pause();
          break;
        default:
          process.stdout.clearLine(0);
          readline.cursorTo(process.stdout, 0);
          process.stdout.write(query + '*'.repeat(rl.line.length));
          break;
      }
    });

    rl.question(query, (value) => {
      rl.history = rl.history.slice(1);
      rl.close();
      resolve(value);
    });
  });
}

function prompt(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  console.log('\n======================================================');
  console.log('👑 TRAVEL TRIP - TẠO / CẬP NHẬT TÀI KHOẢN ADMIN');
  console.log('======================================================\n');

  const args = parseArgs();
  let name = args.name;
  let email = args.email;
  let password = args.password;

  if (!name) {
    name = await prompt('Nhập họ tên Quản trị viên: ');
  }
  if (!email) {
    email = await prompt('Nhập email Quản trị viên: ');
  }
  if (!password) {
    password = await promptHidden('Nhập mật khẩu (tối thiểu 8 ký tự, có chữ hoa, thường & ký tự đặc biệt): ');
    console.log('');
  }

  name = (name || '').trim();
  email = (email || '').trim().toLowerCase();

  if (!name || !email || !password) {
    console.error('❌ Lỗi: Họ tên, email và mật khẩu không được để trống.');
    process.exit(1);
  }

  const checkStrength = validatePasswordStrength(password);
  if (!checkStrength.valid) {
    console.error(`❌ Mật khẩu chưa đạt yêu cầu an toàn: ${checkStrength.message}`);
    process.exit(1);
  }

  try {
    const result = await createAdminUser(name, email, password);
    console.log('\n✅ THÀNH CÔNG:');
    if (result.created) {
      console.log(`   Đã tạo mới Quản trị viên ID #${result.id} [${result.email}]`);
    } else {
      console.log(`   Đã cập nhật tài khoản ID #${result.id} [${result.email}] thành Quản trị viên.`);
    }
    console.log('   Bạn có thể đăng nhập ngay tại: http://localhost:3000/admin-login.html\n');
    process.exit(0);
  } catch (err) {
    console.error(`\n❌ Lỗi khi tạo Admin: ${err.message}\n`);
    process.exit(1);
  }
}

main();

