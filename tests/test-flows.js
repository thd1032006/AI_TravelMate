'use strict';
require('./community-test-client').requireIsolation();
/**
 * Automated Verification Script for Travel Trip Platform
 * Tests authentication, travel map isolation & sharing, favorites, community CRUD, comments, and admin moderation.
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

async function runTests() {
  console.log('=== STARTING AUTOMATED FLOW TESTS ===\n');
  let passCount = 0;
  let failCount = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passCount++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failCount++;
    }
  }

  try {
    // 1. Health check
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.status === 'ok', 'Server health check /api/health');

    // 2. Register & Login Dynamic Test User
    const flowEmail = `flow_user_${Date.now()}@example.com`;
    const regUser = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'Nguyễn Văn Flow',
        email: flowEmail,
        password: 'Password@2026User!',
        confirmPassword: 'Password@2026User!'
      }
    });
    const tokenUser = regUser.data?.user?.token;
    assert(!!tokenUser, 'User registration & session token received successfully');

    // 3. Login Admin (Active Admin via Admin Portal)
    const loginAdmin = await request('/api/v1/auth/admin/login', {
      method: 'POST',
      body: { email: process.env.TRAVEL_TEST_ADMIN, password: process.env.TRAVEL_TEST_PASSWORD }
    });
    const tokenAdmin = loginAdmin.data?.user?.token;
    assert(!!tokenAdmin && loginAdmin.data?.user?.role === 'admin', 'Admin login successful and received admin session token');

    // 4. Travel Map: Save & Retrieve
    const sampleMap = {
      provinces: {
        'Hà Giang': { status: 'visited', visitedAt: '2025-10-15', note: 'Đèo Mã Pí Lèng tuyệt đẹp' },
        'Đà Nẵng': { status: 'planning', note: 'Dự định đi tháng 7' }
      }
    };
    const saveMap = await request('/api/travel-map', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` },
      body: sampleMap
    });
    assert(saveMap.status === 200 && saveMap.data.success, 'Save user travel map');

    const getMap = await request('/api/travel-map', {
      headers: { Authorization: `Bearer ${tokenUser}` }
    });
    assert(getMap.data?.data?.provinces?.['VN-07']?.status === 'visited', 'Retrieve user travel map with correct province status');

    // 5. Travel Map: Sharing
    const shareRes = await request('/api/travel-map/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` }
    });
    const shareToken = shareRes.data?.data?.token;
    assert(!!shareToken, `Generated public share token: ${shareToken}`);

    const sharedView = await request(`/api/travel-map/share/${shareToken}`);
    assert(sharedView.status === 200 && sharedView.data.success && sharedView.data.data?.provinces?.['VN-07'], 'Public shared travel map viewable without auth');

    // 6. Favorites: Toggle & Check
    const destId = 1;
    const toggleFav = await request(`/api/favorites/toggle/${destId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` }
    });
    assert(toggleFav.status === 200 && toggleFav.data.success, `Toggled favorite for destination ${destId}`);

    const checkFav = await request(`/api/favorites/check/${destId}`, {
      headers: { Authorization: `Bearer ${tokenUser}` }
    });
    assert(checkFav.data?.isFavorite === toggleFav.data?.isFavorite, 'Check favorite state matches toggle result');

    const listFavs = await request('/api/favorites', {
      headers: { Authorization: `Bearer ${tokenUser}` }
    });
    assert(Array.isArray(listFavs.data?.data), 'List user favorites returned array');

    // 7. Community: Create post, list, like, comment, report
    const newPost = await request('/api/community', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` },
      body: {
        title: 'Kinh nghiệm phượt Hà Giang mùa hoa tam giác mạch',
        content: 'Chuyến đi 3 ngày 2 đêm rất đáng nhớ với khung cảnh núi đá vôi hùng vĩ...',
        postType: 'blog',
        category: 'mountain',
        destinations: ['Hà Giang']
      }
    });
    const createdPostId = newPost.data?.data?.id;
    assert(newPost.status === 201 && createdPostId, `Created community post with ID: ${createdPostId}`);
    assert(newPost.data?.moderationStatus === 'pending', 'User community post starts pending approval');

    const commApprove = await request(`/api/admin/community/${createdPostId}/approve`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${tokenAdmin}` },
      body: { approved: true }
    });
    assert(commApprove.status === 200 && commApprove.data?.success, 'Admin approved community post');

    const commList = await request('/api/community?post_type=blog');
    assert(commList.data?.data?.some(p => p.id === createdPostId), 'Created post appears in filtered community list');

    // Like
    const likeRes = await request(`/api/community/${createdPostId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` }
    });
    assert(likeRes.data?.success && typeof likeRes.data?.likes === 'number', 'Liked community post');

    // Add Comment
    const commentRes = await request(`/api/community/${createdPostId}/comments`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` },
      body: { content: 'Bài viết rất hữu ích, cảm ơn bạn đã chia sẻ!' }
    });
    assert(commentRes.status === 201 && commentRes.data?.data?.id, 'Added comment to community post');

    const getComments = await request(`/api/community/${createdPostId}/comments`);
    assert(getComments.data?.data?.length > 0, 'Retrieved comment thread for community post');

    // Self-report must be rejected (author cannot report own post)
    const selfReportRes = await request(`/api/community/${createdPostId}/report`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` },
      body: { reason: 'Tự báo cáo' }
    });
    assert(selfReportRes.status === 403, 'Author self-report is rejected with 403');

    // Register second reader (User B) to report the post
    const readerEmail = `flow_reader_${Date.now()}@travelmate.vn`;
    const regReader = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Flow Reader B', email: readerEmail, password: 'FlowUser@123' }
    });
    const tokenReader = regReader.data?.user?.token;
    assert(regReader.status === 201 && tokenReader, 'Registered reader user for report flow');

    const reportRes = await request(`/api/community/${createdPostId}/report`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenReader}` },
      body: { reason: 'Nghi vấn quảng cáo không phù hợp' }
    });
    assert(reportRes.data?.success, 'Reader reported post for moderation');

    // Admin moderate report
    const adminReports = await request('/api/admin/reports', {
      headers: { Authorization: `Bearer ${tokenAdmin}` }
    });
    assert(Array.isArray(adminReports.data?.data) && adminReports.data.data.length > 0, 'Admin successfully fetched content reports');

    const reportItem = adminReports.data.data.find(r => r.item_id === createdPostId || r.target_id === createdPostId);
    if (reportItem) {
      const resolveRes = await request(`/api/admin/reports/${reportItem.id}/resolve`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${tokenAdmin}` },
        body: { action: 'dismiss' }
      });
      assert(resolveRes.data?.success, `Admin resolved content report #${reportItem.id}`);
    }

    // 8. Reviews Flow: Submit review, retrieve list, helpful vote
    const newReview = await request('/api/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser}` },
      body: {
        destinationId: 1,
        rating: 5,
        title: 'Chuyến trải nghiệm Hà Nội tuyệt vời!',
        content: 'Hà Nội mùa thu rất đẹp, thời tiết mát mẻ dễ chịu, ẩm thực phố cổ vô cùng phong phú.',
        images: ['https://images.unsplash.com/photo-1509062522246-3755977927d7']
      }
    });
    const reviewId = newReview.data?.data?.id;
    assert(newReview.status === 201 && reviewId, `Created real review with ID: ${reviewId}`);
    assert(newReview.data?.moderationStatus === 'pending', 'User review starts pending approval');

    const reviewListBefore = await request('/api/reviews?destination_id=1');
    assert(!reviewListBefore.data?.data?.some(r => r.id === reviewId), 'Pending user review hidden until admin approves');

    const approveRev = await request(`/api/admin/reviews/${reviewId}/approve`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${tokenAdmin}` },
      body: { isApproved: true }
    });
    assert(approveRev.status === 200 && approveRev.data?.success, 'Admin approved user review');

    const reviewList = await request('/api/reviews?destination_id=1');
    assert(reviewList.data?.data?.some(r => r.id === reviewId), 'Submitted review appears in destination review list');

    const helpfulVote = await request(`/api/reviews/${reviewId}/helpful`, {
      method: 'POST'
    });
    assert(helpfulVote.status === 200 && helpfulVote.data?.helpful_count >= 1, 'Review helpful vote incremented successfully');

    console.log(`\n=== TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED ===\n`);
    if (failCount) process.exitCode=1;
  } catch (err) {
    console.error('Test execution error:', err);
    process.exitCode=1;
  }
}

runTests();
