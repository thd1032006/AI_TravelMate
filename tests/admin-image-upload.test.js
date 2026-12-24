'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = `http://127.0.0.1:${process.env.PORT}`;
const ADMIN_EMAIL = process.env.TRAVEL_TEST_ADMIN;
const ADMIN_PASSWORD = process.env.TRAVEL_TEST_PASSWORD;

// Minimal valid 1x1 transparent PNG
const VALID_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

async function jsonFetch(url, opts = {}) {
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => null);
  return { status: res.status, data, res };
}

test('Admin upload, library listing, and destination attraction image sync', async () => {
  // 1. Unauthenticated library access rejected
  const unauth = await jsonFetch(`${BASE_URL}/api/upload/library`);
  assert.equal(unauth.status, 401);

  // 2. Register & test regular user cannot access admin upload library
  const userEmail = `user_${Date.now()}@example.test`;
  const reg = await jsonFetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test User', email: userEmail, password: 'UserPass123!' })
  });
  assert.equal(reg.status, 201);
  const userLib = await jsonFetch(`${BASE_URL}/api/upload/library`, {
    headers: { Authorization: `Bearer ${reg.data.user.token}` }
  });
  assert.equal(userLib.status, 403);

  // 3. Admin portal login
  const login = await jsonFetch(`${BASE_URL}/api/auth/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
  });
  assert.equal(login.status, 200);
  const adminToken = login.data.user.token;
  assert.ok(adminToken);

  let uploadedFilename = null;
  try {
    // 4. Upload valid PNG via POST /api/upload
    const uploadRes = await jsonFetch(`${BASE_URL}/api/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ image: VALID_PNG_BASE64, filename: 'sample.png' })
    });
    assert.equal(uploadRes.status, 200);
    assert.equal(uploadRes.data.success, true);
    assert.match(uploadRes.data.url, /^\/uploads\/img_\d+_[a-f0-9]+\.png$/);
    uploadedFilename = uploadRes.data.filename;

    // 5. Uploaded file is publicly served
    const served = await fetch(`${BASE_URL}${uploadRes.data.url}`);
    assert.equal(served.status, 200);

    // 6. Uploaded file appears in GET /api/upload/library
    const libRes = await jsonFetch(`${BASE_URL}/api/upload/library`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(libRes.status, 200);
    assert.equal(libRes.data.success, true);
    assert.ok(libRes.data.data.some(item => item.url === uploadRes.data.url));

    // 7. Updating destination attractions syncs image_url to candidate_places too
    const destRes = await jsonFetch(`${BASE_URL}/api/destinations/2`);
    assert.equal(destRes.status, 200);
    const dest = destRes.data.data;
    assert.ok(Array.isArray(dest.attractions) && dest.attractions.length > 0);

    const updatedAttractions = dest.attractions.map((att, idx) =>
      idx === 0 ? { ...att, image: uploadRes.data.url } : att
    );

    // Prime the search index so this test also checks invalidation after an edit.
    const searchUrl = `${BASE_URL}/api/places/search?q=${encodeURIComponent(updatedAttractions[0].name)}&destinationId=2`;
    assert.equal((await jsonFetch(searchUrl)).status, 200);

    const putRes = await jsonFetch(`${BASE_URL}/api/admin/destinations/2`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ attractions: updatedAttractions })
    });
    assert.equal(putRes.status, 200);

    const verifyDest = await jsonFetch(`${BASE_URL}/api/destinations/2`);
    assert.equal(verifyDest.data.data.attractions[0].image, uploadRes.data.url);

    const placeSearch = await jsonFetch(searchUrl);
    assert.equal(placeSearch.status, 200);
    const syncedPlace = placeSearch.data.data.find(p => p.name === updatedAttractions[0].name);
    assert.ok(syncedPlace, 'Expected attraction to exist in candidate_places');
    assert.equal(syncedPlace.image_url, uploadRes.data.url);
  } finally {
    if (uploadedFilename) {
      const f = path.join(__dirname, '..', 'public', 'uploads', uploadedFilename);
      try { fs.unlinkSync(f); } catch {}
    }
  }
});
