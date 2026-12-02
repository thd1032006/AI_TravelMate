'use strict';
require('./community-test-client').requireIsolation();
/**
 * tests/auth.test.js
 * Comprehensive Authentication & Authorization Security Tests
 * Verifies all 14 mandatory security rules specified in Section I.1
 */

const http = require('http');

const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqOptions = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(url, reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) { json = data; }
        resolve({ status: res.statusCode, headers: res.headers, data: json });
      });
    });

    req.on('error', reject);
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runAuthTests() {
  console.log('=== RUNNING AUTH & PERMISSIONS SECURITY TESTS ===\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Token demo cũ bị từ chối (401)
    const demoBypass1 = await request('/api/v1/auth/me', {
      headers: { Authorization: 'Bearer demo-token-xyz' }
    });
    assert(demoBypass1.status === 401, 'Old demo token "demo-token-xyz" is strictly rejected (401)');

    const demoBypass2 = await request('/api/v1/auth/me', {
      headers: { Authorization: 'Bearer demo-token-reg' }
    });
    assert(demoBypass2.status === 401, 'Old demo token "demo-token-reg" is strictly rejected (401)');

    // 2. Deactivated demo accounts cannot login
    const demoLogin = await request('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'demo@travelmate.vn', password: 'demo123' }
    });
    assert(demoLogin.status === 401 || demoLogin.status === 403, 'Deactivated demo account (demo@travelmate.vn) rejected on login');

    // 3. Wrong password does not create session
    const wrongPass = await request('/api/v1/auth/login', {
      method: 'POST',
      body: { email: process.env.TRAVEL_TEST_ADMIN, password: 'WrongPassword123!' }
    });
    assert(wrongPass.status === 401 && !wrongPass.data?.user?.token, 'Wrong password fails and does not create session (401)');

    // 4. Registration with client-sent role='admin' STILL creates role='user'
    const testEmail = `test_security_${Date.now()}@example.com`;
    const regRes = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'Attacker User',
        email: testEmail,
        password: 'Password@2026Secure!',
        confirmPassword: 'Password@2026Secure!',
        role: 'admin' // Attempted privilege escalation
      }
    });
    assert(regRes.status === 201 && regRes.data?.user?.role === 'user', 'Client role injection attack thwarted: user registered strictly as role="user"');
    const userToken = regRes.data?.user?.token;
    const userId = regRes.data?.user?.id;

    // 5. Unauthenticated guest calling admin API receives 401
    const guestAdmin = await request('/api/v1/admin/stats');
    assert(guestAdmin.status === 401, 'Unauthenticated guest calling admin API receives 401 Unauthorized');

    // 6. Normal authenticated user calling admin API receives 403 Forbidden
    const userAdmin = await request('/api/v1/admin/stats', {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    assert(userAdmin.status === 403, 'Regular user calling admin API receives 403 Forbidden');

    // 7. Admin login via user portal is rejected (403); admin login via admin portal succeeds
    const adminOnUserPortal = await request('/api/v1/auth/login', {
      method: 'POST',
      body: { email: process.env.TRAVEL_TEST_ADMIN, password: process.env.TRAVEL_TEST_PASSWORD }
    });
    assert(adminOnUserPortal.status === 403 && !adminOnUserPortal.data?.user?.token, 'Admin account rejected on user login portal without creating session (403)');

    const adminLogin = await request('/api/v1/auth/admin/login', {
      method: 'POST',
      body: { email: process.env.TRAVEL_TEST_ADMIN, password: process.env.TRAVEL_TEST_PASSWORD }
    });
    const adminToken = adminLogin.data?.user?.token;
    assert(adminLogin.status === 200 && adminLogin.data?.user?.role === 'admin' && adminLogin.data?.user?.authPortal === 'admin' && !!adminToken, 'Admin login succeeds via admin portal with role="admin" and server session token');

    // 8. Admin accessing admin API receives 200 OK
    const adminStats = await request('/api/v1/admin/stats', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(adminStats.status === 200 && adminStats.data?.success, 'Admin successfully accesses admin API with 200 OK and live DB metrics');

    // 9. Server-level protection of /admin-dashboard.html
    // Guest accessing /admin-dashboard.html -> 302 redirect to admin login
    const guestDashboard = await request('/admin-dashboard.html');
    assert(guestDashboard.status === 302 && guestDashboard.headers.location?.includes('admin-login.html'), 'Guest accessing /admin-dashboard.html redirected to /admin-login.html (302)');

    // 10. Logout revokes server session in SQLite
    const logoutRes = await request('/api/v1/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` }
    });
    assert(logoutRes.status === 200 && logoutRes.data?.success, 'Logout endpoint returns success');

    // Check that revoked token is immediately rejected on subsequent requests
    const checkRevoked = await request('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    assert(checkRevoked.status === 401, 'Revoked session token is rejected with 401 Unauthorized immediately after logout');

    // 11. Locked account loses access immediately even if token was issued
    // Register temporary user, login, then admin locks it
    const lockTestEmail = `lock_test_${Date.now()}@example.com`;
    const lockReg = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'To Be Locked',
        email: lockTestEmail,
        password: 'Password@2026Secure!',
        confirmPassword: 'Password@2026Secure!'
      }
    });
    const lockUserToken = lockReg.data?.user?.token;
    const lockUserId = lockReg.data?.user?.id;

    // Lock user via admin
    const lockAction = await request(`/api/v1/admin/users/${lockUserId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { isActive: false }
    });
    assert(lockAction.status === 200, 'Admin successfully locked target user');

    // Verify locked user token is rejected on /api/v1/auth/me
    const verifyLocked = await request('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${lockUserToken}` }
    });
    assert(verifyLocked.status === 401 || verifyLocked.status === 403, 'Locked account loses access immediately (401/403) with existing token');

    // 12. Password change requires current password and revokes old sessions
    const pwdEmail = `pwd_change_${Date.now()}@example.com`;
    const pwdReg = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'Password Changer',
        email: pwdEmail,
        password: 'Password@2026OldPass!',
        confirmPassword: 'Password@2026OldPass!'
      }
    });
    const oldSessionToken = pwdReg.data?.user?.token;

    // Attempt change with wrong current password -> rejected
    const badChange = await request('/api/v1/auth/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${oldSessionToken}` },
      body: {
        currentPassword: 'IncorrectOldPassword!',
        newPassword: 'Password@2026NewPass!',
        confirmPassword: 'Password@2026NewPass!'
      }
    });
    assert(badChange.status === 400, 'Change password with incorrect current password is rejected (400)');

    // Correct change password
    const goodChange = await request('/api/v1/auth/change-password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${oldSessionToken}` },
      body: {
        currentPassword: 'Password@2026OldPass!',
        newPassword: 'Password@2026NewPass!',
        confirmPassword: 'Password@2026NewPass!'
      }
    });
    assert(goodChange.status === 200 && goodChange.data?.success, 'Change password succeeded with valid current password');
    const newSessionToken = goodChange.data?.token;

    // Old token should now be revoked
    const checkOldRevoked = await request('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${oldSessionToken}` }
    });
    assert(checkOldRevoked.status === 401, 'Old session token revoked upon password change');

    // New token works
    const checkNewWorks = await request('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${newSessionToken}` }
    });
    assert(checkNewWorks.status === 200 && checkNewWorks.data?.data?.email === pwdEmail, 'New session token issued upon password change is valid');

    console.log(`\n=== AUTH TEST SUMMARY: ${passed} PASSED, ${failed} FAILED ===\n`);
    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runAuthTests();

