'use strict';
require('./community-test-client').requireIsolation();
/**
 * tests/ownership.test.js
 * Multi-user ownership & cross-account isolation tests (Section I.2)
 * Verifies that User B cannot read, update, or delete User A's private resources.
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

async function runOwnershipTests() {
  console.log('=== RUNNING RESOURCE OWNERSHIP & ISOLATION TESTS ===\n');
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
    // 1. Create User A and User B
    const time = Date.now();
    const userARes = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'User Alpha',
        email: `user_alpha_${time}@example.com`,
        password: 'Password@2026Alpha!',
        confirmPassword: 'Password@2026Alpha!'
      }
    });
    const tokenA = userARes.data?.user?.token;
    const userAId = userARes.data?.user?.id;
    assert(!!tokenA, 'Created User Alpha (Owner)');

    const userBRes = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'User Beta',
        email: `user_beta_${time}@example.com`,
        password: 'Password@2026Beta!',
        confirmPassword: 'Password@2026Beta!'
      }
    });
    const tokenB = userBRes.data?.user?.token;
    const userBId = userBRes.data?.user?.id;
    assert(!!tokenB, 'Created User Beta (Attacker/Third-party)');

    // 2. User A creates a PRIVATE trip
    const tripARes = await request('/api/v1/trips', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        title: 'Chuyến đi bí mật của Alpha',
        destination: 'Hà Giang',
        startDate: '2026-12-01',
        endDate: '2026-12-05',
        duration: 5,
        totalBudget: 5000000,
        isPublic: false
      }
    });
    const tripAId = tripARes.data?.data?.id;
    assert(tripARes.status === 201 && !!tripAId, `User A created private trip #${tripAId}`);

    // 3. User A adds an expense to trip A
    const expARes = await request(`/api/v1/trips/${tripAId}/expenses`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        category: 'Khách sạn',
        amount: 1500000,
        description: 'Tiền phòng homestay Bản Díu',
        date: '2026-12-02'
      }
    });
    const expAId = expARes.data?.data?.id;
    assert(expARes.status === 201 && !!expAId, `User A added private expense #${expAId} to trip #${tripAId}`);

    // 4. TEST: User B CANNOT read User A's private trip
    const bReadTrip = await request(`/api/v1/trips/${tripAId}`, {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert(bReadTrip.status === 404, 'User B cannot read User A private trip (returns 404)');

    // 5. TEST: User B CANNOT read User A's expenses
    const bReadExp = await request(`/api/v1/trips/${tripAId}/expenses`, {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert(bReadExp.status === 404, 'User B cannot read User A trip expenses (returns 404)');

    // 6. TEST: User B CANNOT add an expense to User A's trip
    const bAddExp = await request(`/api/v1/trips/${tripAId}/expenses`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
      body: {
        category: 'Ăn uống',
        amount: 999999,
        description: 'Khoản chi giả mạo của B'
      }
    });
    assert(bAddExp.status === 404, 'User B cannot inject expense into User A trip (returns 404)');

    // 7. TEST: User B CANNOT delete User A's expense
    const bDelExp = await request(`/api/v1/trips/${tripAId}/expenses/${expAId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert(bDelExp.status === 404, 'User B cannot delete User A trip expense (returns 404)');

    // 8. TEST: User B CANNOT delete User A's trip
    const bDelTrip = await request(`/api/v1/trips/${tripAId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert(bDelTrip.status === 404, 'User B cannot delete User A trip (returns 404)');

    // 9. TEST: User A Travel Map isolation
    // User A marks a province with private notes
    const mapARes = await request('/api/v1/travel-map', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        province_code: 'Lào Cai',
        status: 'visited',
        visited_date: '2026-10-10',
        notes: 'Ghi chú cực kỳ riêng tư của Alpha'
      }
    });
    assert(mapARes.status === 200, 'User A saved private travel map entry');

    // User B gets their own map -> must NOT contain User A's entries
    const mapBRes = await request('/api/v1/travel-map', {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert(!mapBRes.data?.data?.provinces?.['Lào Cai'], 'User B travel map is strictly isolated from User A (does not contain A markers)');

    // 10. TEST: User B CANNOT unmark User A's province
    const bUnmark = await request('/api/v1/travel-map/L%C3%A0o%20Cai', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert(bUnmark.status === 200 && bUnmark.data?.deleted === false, 'User B cannot unmark User A province marker');

    // Verify User A still has the province marked (canonical VN-02 for Lào Cai)
    const verifyA = await request('/api/v1/travel-map', {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    assert(verifyA.data?.data?.provinces?.['VN-02']?.status === 'visited', 'User A travel map marker remains intact after User B attack');

    // 11. TEST: User A creates public read-only share link WITHOUT notes
    const shareLinkRes = await request('/api/v1/travel-map/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { include_notes: false }
    });
    const shareToken = shareLinkRes.data?.data?.token;
    assert(!!shareToken, `User A created public share link token: ${shareToken}`);

    // Public guest views shared map: notes MUST BE NULL
    const guestShared = await request(`/api/v1/travel-map/share/${shareToken}`);
    assert(guestShared.status === 200 && guestShared.data?.data?.provinces?.['VN-02']?.notes === null, 'Public shared map hides private notes when include_notes=false');

    // 12. TEST: User A revokes share link
    const revokeRes = await request('/api/v1/travel-map/share/revoke', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    assert(revokeRes.status === 200, 'User A revoked public share link');

    // Subsequent access with revoked token -> 404
    const guestRevoked = await request(`/api/v1/travel-map/share/${shareToken}`);
    assert(guestRevoked.status === 404, 'Revoked share token is immediately rejected with 404 Not Found');

    console.log(`\n=== OWNERSHIP TEST SUMMARY: ${passed} PASSED, ${failed} FAILED ===\n`);
    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Ownership test error:', err);
    process.exit(1);
  }
}

runOwnershipTests();

