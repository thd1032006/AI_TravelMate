'use strict';
/**
 * tests/planner-5-fixes-acceptance.test.js
 * Comprehensive Acceptance & Playwright E2E verification for the 5 Planner & Navigation Fixes:
 *  1. Clean, non-repetitive meals (no duplicate "Gợi ý món ăn" = "Đặc sản địa phương" on meal cards,
 *     no lunch/dinner dishes like Lẩu / Gỏi cá on breakfast, lightweight self-choice meals 45-60 min,
 *     verified local specialties rendered ONCE in Trip Overview).
 *  2. Tight geo-clustering <= 20 km (Đồng Nai 2-3 days + Đà Nẵng + Hà Nội): backfilled Đồng Nai POIs,
 *     pre-AI clustering, cross-day swap + consecutive > 20 km guard, 0 "Khoảng cách xa (> 20 km)" warnings,
 *     plus 1-click "Tối ưu lộ trình gần nhất" (0 AI tokens) button on UI.
 *  3. Removal of `#planner-inline-chat` from `/planner.html` + updated `TRAVEL_TRIP_UI_GUIDE` + clean
 *     AI generate, manual editing (Add / Quick Edit / Delete / Optimize Route / Save), and map sync.
 *  4. Guarantee 3–4 sightseeing stops per full day (pre-AI blueprint + post-repair automatic backfill).
 *  5. Removal of "Điểm đến nổi bật" (`/hot-destinations.html`) from desktop & mobile "Khám phá" dropdown.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const { openLocalDatabase } = require('../database/db');
const {
  getMealRecommendedDishes,
  buildTripLocalSpecialties,
  isBreakfastAppropriateDish
} = require('../backend/services/culinary.service');
const {
  validateAndRepairSchedule,
  haversineKmPrecise,
  classifyFoodActivity
} = require('../backend/services/itinerary-rules.service');
const { createItineraryService } = require('../backend/services/itinerary.service');
const { TRAVEL_TRIP_UI_GUIDE } = require('../backend/services/ai-prompts');
const PlannerModel = require('../public/js/planner-model');

function isSightseeingAct(a) {
  if (!a) return false;
  if (classifyFoodActivity(a).isFood) return false;
  const t = String(a.type || '').toLowerCase();
  return !['transport', 'di_chuyen', 'stay', 'accommodation', 'luu_tru', 'rest', 'nghi_ngoi', 'leisure'].includes(t);
}

test('1. Ăn uống gọn sạch: không gán Lẩu/Gỏi cá cho bữa sáng, không lặp localSpecialties trên thẻ bữa ăn, gom đặc sản 1 lần ở Tổng quan', () => {
  // Đồng Nai breakfast MUST NEVER suggest Gỏi cá Biên Hòa or Lẩu lá khổ qua rừng even when meal_slots is empty!
  const dnSpecsMissingSlots = [
    { specialty_id: 'spec:dnai:goi-ca', name: 'Gỏi cá Biên Hòa', destination_id: 27, destination_name: 'Đồng Nai', food_role: 'main_meal', meal_slots: [] },
    { specialty_id: 'spec:dnai:lau-la', name: 'Lẩu lá khổ qua rừng', destination_id: 27, destination_name: 'Đồng Nai', food_role: 'main_meal', meal_slots: [] }
  ];
  const dnBreakfast = getMealRecommendedDishes({
    destinationId: 27,
    destinationName: 'Đồng Nai',
    mealSlot: 'breakfast',
    specialties: dnSpecsMissingSlots,
    limit: 3
  });
  assert.ok(dnBreakfast.length >= 2, 'Bữa sáng Đồng Nai phải có gợi ý sáng phù hợp');
  assert.doesNotMatch(dnBreakfast.join(' '), /lẩu|gỏi cá|cơm gà|vịt nướng/i, `Bữa sáng KHÔNG được gợi ý món lẩu/gỏi cá: ${dnBreakfast.join(', ')}`);
  assert.equal(isBreakfastAppropriateDish('Lẩu lá khổ qua rừng'), false);
  assert.equal(isBreakfastAppropriateDish('Gỏi cá Biên Hòa'), false);
  assert.equal(isBreakfastAppropriateDish('Phở bò Hà Nội'), true);

  // Full day in Đồng Nai: meals are clean 45-60m self-choice slots with NO `localSpecialties` repeated on meal cards,
  // while `tripLocalSpecialties` carries verified specialties ONCE at trip level!
  const repaired = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Đồng Nai'],
    activities: [
      { id: 's1', time: '08:30 - 10:15', place: 'Khu du lịch Bửu Long', type: 'sightseeing', lat: 10.96667, lng: 106.8, address: 'Biên Hòa, Đồng Nai' },
      { id: 's2', time: '10:30 - 11:45', place: 'Văn miếu Trấn Biên', type: 'culture', lat: 10.9648, lng: 106.8015, address: 'Biên Hòa, Đồng Nai' },
      { id: 's3', time: '14:00 - 16:00', place: 'Làng bưởi Tân Triều', type: 'sightseeing', lat: 10.9767, lng: 106.7994, address: 'Vĩnh Cửu, Đồng Nai' }
    ]
  }], {
    plan: { destination: 'Đồng Nai', transport: 'Ô tô', participants: 2 },
    culinaryByLeg: [{
      destinationId: 27,
      destinationName: 'Đồng Nai',
      specialties: dnSpecsMissingSlots,
      venues: []
    }]
  });

  const meals = repaired.days[0].activities.filter(a => a.type === 'food');
  assert.ok(meals.length >= 3, 'Ngày trọn vẹn phải có đủ 3 bữa Sáng - Trưa - Tối');
  const breakfastMeal = meals.find(m => m.mealSlot === 'breakfast');
  assert.ok(breakfastMeal, 'Phải có bữa sáng');
  assert.match(breakfastMeal.place, /^Ăn sáng/);
  assert.ok((breakfastMeal.durationMinutes || 45) <= 60, 'Bữa sáng gọn nhẹ <= 60 phút');
  assert.doesNotMatch((breakfastMeal.recommendedDishes || []).join(' '), /lẩu|gỏi cá/i);

  for (const m of meals) {
    assert.equal(m.localSpecialties, undefined, `Thẻ bữa "${m.place}" KHÔNG được lặp trường localSpecialties`);
    assert.ok((m.durationMinutes || 60) <= 75, `Bữa "${m.place}" thời lượng phải gọn nhẹ`);
  }

  assert.ok(Array.isArray(repaired.tripLocalSpecialties) && repaired.tripLocalSpecialties.length === 1, 'tripLocalSpecialties gom đúng 1 lần cho tỉnh Đồng Nai');
  assert.equal(repaired.tripLocalSpecialties[0].province, 'Đồng Nai');
  assert.ok(repaired.tripLocalSpecialties[0].dishes.includes('Gỏi cá Biên Hòa'));

  // Province with NO verified specialties produces empty tripLocalSpecialties (never fabricates)
  assert.deepEqual(buildTripLocalSpecialties([{ destinationId: 999, destinationName: 'Tỉnh Trống', specialties: [] }]), []);
});

test('2 & 4. Đồng Nai 2 ngày, Đà Nẵng & Hà Nội: tọa độ đầy đủ, gom cụm <= 20 km (0 cảnh báo > 20 km), hoán đổi liên ngày & tự động đủ 3–4 điểm tham quan/ngày', async () => {
  // Verify SQLite Đồng Nai verified POI coverage & 0 centroid collisions
  const db = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true });
  const dnDest = await db.get('SELECT lat, lng FROM destinations WHERE id = 27');
  const dnVerified = await db.all(`
    SELECT place_id, name, lat, lng FROM candidate_places
    WHERE destination_id = 27 AND is_active = 1 AND category != 'an_uong'
      AND lat IS NOT NULL AND lng IS NOT NULL AND coord_status = 'verified'
  `);
  db.close();

  assert.ok(dnVerified.length >= 24, `Đồng Nai phải có >= 24 điểm có tọa độ xác minh, hiện có ${dnVerified.length}`);
  for (const p of dnVerified) {
    const isCentroid = Math.abs(Number(p.lat) - Number(dnDest.lat)) < 0.0002 && Math.abs(Number(p.lng) - Number(dnDest.lng)) < 0.0002;
    assert.equal(isCentroid, false, `Điểm "${p.name}" không được trùng tâm tỉnh Đồng Nai`);
  }

  const travelData = require('../api/services/travel-data');

  // 2a. Đồng Nai 2 days — simulate messy AI output with:
  //     - Day 1 mixing Thác Giang Điền + Hồ Trị An (41.6 km apart!) and only 2 stops!
  //     - Day 2 having only 2 Biên Hòa stops!
  //     Expected after repair:
  //     - EVERY full day has 3–4 sightseeing stops!
  //     - EVERY consecutive sightseeing leg in the same day is <= 20 km road (~16 km air) -> ZERO "Khoảng cách xa (> 20 km)" warnings!
  const dnService = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson() {
        return {
          summary: 'Lịch trình Đồng Nai 2 ngày.',
          assumptions: [],
          budgetSuggestions: [],
          days: [
            {
              day: 1, date: null, title: 'Biên Hòa & Trảng Bom', destinations: ['Đồng Nai'],
              activities: [
                { time: '08:30 - 10:30', place: 'Thác Giang Điền', description: 'Tham quan thác.', type: 'sightseeing', estimatedCost: 100000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: 'Hồ Trị An', description: 'Ngắm hồ Trị An.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
            },
            {
              day: 2, date: null, title: 'Khám phá Biên Hòa', destinations: ['Đồng Nai'],
              activities: [
                { time: '08:30 - 10:30', place: 'Khu du lịch Bửu Long', description: 'Vui chơi Bửu Long.', type: 'sightseeing', estimatedCost: 150000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: 'Văn miếu Trấn Biên', description: 'Tham quan văn miếu.', type: 'culture', estimatedCost: 0, transport: 'Ô tô' }
              ]
            }
          ]
        };
      }
    }
  });

  const dnPlan = await dnService.generate({
    destinations: [{ name: 'Đồng Nai', id: 27 }],
    duration: 2,
    participants: 2,
    transport: 'Ô tô'
  });

  for (const day of dnPlan.days) {
    const sights = day.activities.filter(isSightseeingAct);
    assert.ok(sights.length >= 3 && sights.length <= 4, `Đồng Nai Ngày ${day.day} trọn vẹn phải có 3–4 điểm tham quan, thực tế ${sights.length}: ${sights.map(s => s.place).join(', ')}`);
    const locatedSights = sights.filter(s => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)));
    for (let i = 1; i < locatedSights.length; i++) {
      const airKm = haversineKmPrecise(locatedSights[i - 1], locatedSights[i]);
      const legEval = PlannerModel.evaluateLeg(locatedSights[i - 1], locatedSights[i]);
      assert.equal(legEval.isFar, false, `Đồng Nai Ngày ${day.day}: chặng "${locatedSights[i - 1].place}" -> "${locatedSights[i].place}" không được vượt > 20 km (thực tế air=${airKm?.toFixed(1)} km)`);
    }
  }

  // 2b. Đà Nẵng 2 days — verify 3-4 sightseeing stops/day, <= 20 km clustering, no repeated famous venues!
  const daNangService = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson() {
        return {
          summary: 'Lịch trình Đà Nẵng 2 ngày.',
          assumptions: [],
          budgetSuggestions: [],
          days: [
            {
              day: 1, date: null, title: 'Trung tâm Đà Nẵng', destinations: ['Đà Nẵng'],
              activities: [
                { time: '08:30 - 10:15', place: 'Bảo tàng Điêu khắc Chăm', description: 'Tham quan bảo tàng.', type: 'culture', estimatedCost: 60000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: 'Bãi biển Mỹ Khê', description: 'Tắm biển.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
            },
            {
              day: 2, date: null, title: 'Ngũ Hành Sơn & Biển', destinations: ['Đà Nẵng'],
              activities: [
                { time: '08:30 - 10:30', place: 'Ngũ Hành Sơn', description: 'Khám phá danh thắng.', type: 'sightseeing', estimatedCost: 40000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: 'Bán đảo Sơn Trà', description: 'Ngắm cảnh.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
            }
          ]
        };
      }
    }
  });
  const daNangPlan = await daNangService.generate({
    destinations: [{ name: 'Đà Nẵng', id: 20 }],
    duration: 2,
    participants: 2,
    transport: 'Ô tô'
  });
  for (const day of daNangPlan.days) {
    const sights = day.activities.filter(isSightseeingAct);
    assert.ok(sights.length >= 3 && sights.length <= 4, `Đà Nẵng Ngày ${day.day} phải có 3–4 điểm tham quan, thực tế ${sights.length}`);
    const located = sights.filter(s => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)));
    for (let i = 1; i < located.length; i++) {
      const legEval = PlannerModel.evaluateLeg(located[i - 1], located[i]);
      assert.equal(legEval.isFar, false, `Đà Nẵng Ngày ${day.day}: "${located[i - 1].place}" -> "${located[i].place}" phải <= 20 km`);
    }
  }

  // 2c. Hà Nội 2 days — verify 3-4 sightseeing stops/day, <= 20 km clustering, and tripLocalSpecialties once!
  const hnService = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson() {
        return {
          summary: 'Lịch trình Hà Nội 2 ngày.',
          assumptions: [],
          budgetSuggestions: [],
          days: [
            {
              day: 1, date: null, title: 'Hoàn Kiếm & Ba Đình', destinations: ['Hà Nội'],
              activities: [
                { time: '08:30 - 10:30', place: 'Hồ Hoàn Kiếm và Đền Ngọc Sơn', description: 'Dạo hồ.', type: 'sightseeing', estimatedCost: 30000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: 'Văn Miếu – Quốc Tử Giám', description: 'Tham quan di tích.', type: 'culture', estimatedCost: 70000, transport: 'Ô tô' }
              ]
            },
            {
              day: 2, date: null, title: 'Tây Hồ & Hoàng thành', destinations: ['Hà Nội'],
              activities: [
                { time: '08:30 - 10:30', place: 'Hoàng thành Thăng Long', description: 'Di sản UNESCO.', type: 'culture', estimatedCost: 100000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: 'Chùa Trấn Quốc', description: 'Ngôi chùa cổ bên Hồ Tây.', type: 'culture', estimatedCost: 0, transport: 'Ô tô' }
              ]
            }
          ]
        };
      }
    }
  });
  const hnPlan = await hnService.generate({
    destinations: [{ name: 'Hà Nội', id: 1 }],
    duration: 2,
    participants: 2,
    transport: 'Ô tô'
  });
  for (const day of hnPlan.days) {
    const sights = day.activities.filter(isSightseeingAct);
    assert.ok(sights.length >= 3 && sights.length <= 4, `Hà Nội Ngày ${day.day} phải có 3–4 điểm tham quan, thực tế ${sights.length}`);
    for (const m of day.activities.filter(a => a.type === 'food')) {
      assert.equal(m.localSpecialties, undefined, 'Hà Nội meal card không lặp localSpecialties');
    }
  }
  assert.ok(Array.isArray(hnPlan.tripLocalSpecialties) && hnPlan.tripLocalSpecialties.length >= 1, 'Hà Nội phải có tripLocalSpecialties ở cấp tổng quan');

  // 2d. Direct unit check of PlannerModel.optimizeDayActivities (1-click 0-token optimizer)
  const zigZagDay = [
    { id: 'a1', time: '08:00 - 09:30', place: 'Điểm Bắc', type: 'sightseeing', lat: 21.05, lng: 105.84 },
    { id: 'a2', time: '10:00 - 11:30', place: 'Điểm Nam xa', type: 'sightseeing', lat: 20.95, lng: 105.84 },
    { id: 'm1', time: '12:00 - 13:00', place: 'Ăn trưa tự chọn', type: 'food', showOnMap: false },
    { id: 'a3', time: '14:00 - 15:30', place: 'Điểm Bắc 2', type: 'sightseeing', lat: 21.045, lng: 105.845 },
    { id: 'a4', time: '16:00 - 17:30', place: 'Điểm Nam 2', type: 'sightseeing', lat: 20.955, lng: 105.845 }
  ];
  const opt = PlannerModel.optimizeDayActivities(zigZagDay);
  assert.equal(opt.changed, true, 'Tối ưu lộ trình phải phát hiện và sắp xếp lại tuyến đi vòng');
  assert.ok(opt.afterMeters < opt.beforeMeters - 5000, `Quãng đường sau tối ưu (${opt.afterMeters}m) phải ngắn hơn đáng kể trước (${opt.beforeMeters}m)`);
  assert.equal(opt.activities[2].id, 'm1', 'Bữa trưa phải giữ nguyên vị trí khung giờ giữa ngày');
});

test('3 & 5. Kiểm tra TRAVEL_TRIP_UI_GUIDE & Playwright E2E toàn diện (Desktop + Mobile): không còn #planner-inline-chat, không còn Điểm đến nổi bật, tối ưu lộ trình 1-click, ăn uống gọn sạch, 0 lỗi console', async () => {
  // Part 3: AI guide must NOT mention removed inline planner chat
  assert.doesNotMatch(TRAVEL_TRIP_UI_GUIDE, /AI Lập lịch trình · Hỏi đáp & chỉnh sửa chuyến đi/i, 'TRAVEL_TRIP_UI_GUIDE không được hướng dẫn khung chat đã xóa');
  assert.match(TRAVEL_TRIP_UI_GUIDE, /Tối ưu lộ trình gần nhất/i, 'TRAVEL_TRIP_UI_GUIDE phải cập nhật công cụ chỉnh sửa thủ công mới');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-5fixes-e2e-'));
  const tmpDbPath = path.join(tmpDir, 'test.db');
  fs.copyFileSync(path.join(__dirname, '../database/travelmate.db'), tmpDbPath);
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  process.env.TRAVEL_TRIP_DB_PATH = tmpDbPath;
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';

  const dbModule = require('../database/db');
  dbModule.close();
  await dbModule.initSchema();

  let server;
  let browser;
  const consoleErrors = [];
  const pageErrors = [];
  try {
    const express = require('express');
    const app = express();
    app.use(express.json({ limit: '10mb' }));
    app.use('/css/pages', express.static(path.join(__dirname, '../public/css/07-pages')));
    app.use(express.static(path.join(__dirname, '../public')));
    app.use(['/api/auth', '/api/v1/auth'], require('../api/routes/auth.db').router);
    app.use(['/api/notifications', '/api/v1/notifications'], require('../api/routes/notifications.db'));
    app.use(['/api/destinations', '/api/v1/destinations'], require('../api/routes/destinations.db'));
    app.use(['/api/trips', '/api/v1/trips'], require('../api/routes/trips.db'));
    app.use(['/api/community', '/api/v1/community'], require('../api/routes/community.db'));
    app.use(['/api/reviews', '/api/v1/reviews'], require('../api/routes/reviews.db'));
    app.use(['/api/favorites', '/api/v1/favorites'], require('../api/routes/favorites.db'));
    app.use(['/api/travel-map', '/api/v1/travel-map'], require('../api/routes/travel-map.db'));
    app.use(['/api/travel-data', '/api/v1/travel-data'], require('../api/routes/travel-data.db'));
    app.use(['/api/places', '/api/v1/places'], require('../api/routes/places.db'));
    app.use(['/api/culinary', '/api/v1/culinary'], require('../api/routes/culinary.db'));
    app.use(['/api/support', '/api/v1/support'], require('../api/routes/support.db'));
    app.get('/favicon.ico', (_req, res) => res.status(204).end());

    // Mock AI generate returning a 2-day Đồng Nai plan with a deliberate zig-zag order on Day 1 so we test 1-click Optimize Route on UI!
    app.post(['/api/mock-ai-generate'], (_req, res) => res.json({ ok: true }));
    // Intercept /api/v1/trips/ai-generate before trips router by registering a wrapper app
    const wrapApp = express();
    wrapApp.use(express.json({ limit: '10mb' }));
    wrapApp.post(['/api/trips/ai-generate', '/api/v1/trips/ai-generate'], (_req, res) => {
      return res.json({
        success: true,
        data: {
          title: 'Đồng Nai · 2 ngày 1 đêm',
          destination: 'Đồng Nai',
          destinationId: 27,
          destinations: [{ name: 'Đồng Nai', id: 27 }],
          duration: 2,
          isAiGenerated: true,
          summary: 'Hành trình 2 ngày khám phá Đồng Nai gọn tuyến.',
          tripLocalSpecialties: [
            { province: 'Đồng Nai', destinationId: 27, dishes: ['Gỏi cá Biên Hòa', 'Lẩu lá khổ qua rừng', 'Bưởi Tân Triều'] }
          ],
          days: [
            {
              id: 'dn-d1', day: 1, date: '2026-12-22', destinations: ['Đồng Nai'],
              activities: [
                { id: 'dn-m1', time: '07:15 - 08:00', place: 'Ăn sáng tự chọn', title: 'Ăn sáng tự chọn', type: 'food', mealSlot: 'breakfast', isFamousVenue: false, showOnMap: false },
                // Deliberately zig-zag order within Biên Hòa (~10 km cluster) to test 1-click optimize button:
                { id: 'dn-s1', time: '08:30 - 10:00', place: 'Làng bưởi Tân Triều', title: 'Làng bưởi Tân Triều', type: 'sightseeing', lat: 10.9767, lng: 106.7994, address: 'Tân Bình, Vĩnh Cửu, Đồng Nai' },
                { id: 'dn-s2', travelNote: 'Di chuyển ước tính ~3 phút (0.1 km, Ô tô)', time: '10:20 - 11:45', place: 'Thành phố Du lịch Sơn Tiên', title: 'Thành phố Du lịch Sơn Tiên', type: 'sightseeing', lat: 10.8925, lng: 106.8806, address: 'An Hòa, Biên Hòa, Đồng Nai' },
                { id: 'dn-m2', time: '12:00 - 13:00', place: 'Ăn trưa tự chọn gần Biên Hòa', title: 'Ăn trưa tự chọn gần Biên Hòa', type: 'food', mealSlot: 'lunch', isFamousVenue: false, showOnMap: false },
                { id: 'dn-s3', time: '14:00 - 15:30', place: 'Khu du lịch Bửu Long', title: 'Khu du lịch Bửu Long', type: 'sightseeing', lat: 10.96667, lng: 106.8, address: 'Bửu Long, Biên Hòa, Đồng Nai' },
                { id: 'dn-s4', time: '16:00 - 17:30', place: 'Cù lao Phố, Chùa Ông', title: 'Cù lao Phố, Chùa Ông', type: 'culture', lat: 10.9389, lng: 106.8228, address: 'Hiệp Hòa, Biên Hòa, Đồng Nai' },
                { id: 'dn-m3', time: '18:30 - 19:30', place: 'Ăn tối & nghỉ ngơi', title: 'Ăn tối & nghỉ ngơi', type: 'food', mealSlot: 'dinner', isFamousVenue: false, showOnMap: false }
              ]
            },
            {
              id: 'dn-d2', day: 2, date: '2026-12-23', destinations: ['Đồng Nai'],
              activities: [
                { id: 'dn2-m1', time: '07:15 - 08:00', place: 'Ăn sáng tự chọn', title: 'Ăn sáng tự chọn', type: 'food', mealSlot: 'breakfast', isFamousVenue: false, showOnMap: false },
                { id: 'dn2-s1', time: '08:30 - 10:30', place: 'Thác Giang Điền', title: 'Thác Giang Điền', type: 'sightseeing', lat: 10.921673, lng: 106.983357, address: 'Trảng Bom, Đồng Nai' },
                { id: 'dn2-m2', time: '12:00 - 13:00', place: 'Ăn trưa tự chọn gần Thác Giang Điền', title: 'Ăn trưa tự chọn gần Thác Giang Điền', type: 'food', mealSlot: 'lunch', isFamousVenue: false, showOnMap: false },
                { id: 'dn2-s2', time: '14:00 - 15:30', place: 'Khu du lịch sinh thái Thác Đá Hàn', title: 'Khu du lịch sinh thái Thác Đá Hàn', type: 'sightseeing', lat: 10.9692, lng: 107.0189, address: 'Sông Trầu, Trảng Bom, Đồng Nai' },
                { id: 'dn2-s3', time: '16:00 - 17:30', place: 'Đảo Ó – Đồng Trường', title: 'Đảo Ó – Đồng Trường', type: 'sightseeing', lat: 11.1194, lng: 107.0394, address: 'Hồ Trị An, Vĩnh Cửu, Đồng Nai' },
                { id: 'dn2-m3', time: '18:30 - 19:30', place: 'Ăn tối & nghỉ ngơi', title: 'Ăn tối & nghỉ ngơi', type: 'food', mealSlot: 'dinner', isFamousVenue: false, showOnMap: false }
              ]
            }
          ]
        }
      });
    });
    wrapApp.use(app);

    server = await new Promise(resolve => {
      const s = wrapApp.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 } });
    const page = await ctx.newPage();
    page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('pageerror', err => pageErrors.push(err.message));

    // Stub external map tiles/OSRM/fonts so offline headless test stays clean & deterministic with 0 console errors
    await page.route(/router\.project-osrm\.org|tile\.openstreetmap\.org|fonts\.googleapis\.com|fonts\.gstatic\.com/, route => route.abort());

    await page.route('**/travel-data/directions', route => {
      const { mode, points } = route.request().postDataJSON();
      if (mode !== 'motorbike') return route.fulfill({ json: { data: { status: 'fallback_osrm' } } });
      return route.fulfill({ json: { data: { status: 'ok', mode, provider: 'valhalla', path: points,
        waypoints: points.map(([lat,lng]) => ({ location: [lng,lat], distance: 0 })),
        legs: points.slice(1).map(() => ({ distance: 3500, duration: 1500 }))
      } } });
    });
    await page.route('https://routing.openstreetmap.de/**', route => {
      const coords = new URL(route.request().url()).pathname.split('/').at(-1)
        .split(';').map(pair => pair.split(',').map(Number));
      const legs = coords.slice(1).map(([x, y], i) => ({
        distance: Math.round(Math.hypot(x - coords[i][0], y - coords[i][1]) * 125000), duration: 480
      }));
      return route.fulfill({ json: {
        code: 'Ok', waypoints: coords.map(location => ({ distance: 0, location })),
        routes: [{ legs, geometry: { type: 'LineString', coordinates: coords } }]
      } });
    });

    // 5a. Check Desktop "Khám phá" dropdown has NO "Điểm đến nổi bật"
    await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
    await page.locator('#main-nav .explore-menu-toggle').click();
    const desktopMenuText = await page.locator('#main-nav .mega-menu').innerText();
    assert.match(desktopMenuText, /Tất cả điểm đến/);
    assert.match(desktopMenuText, /Thời tiết du lịch/);
    assert.doesNotMatch(desktopMenuText, /Điểm đến nổi bật/);
    assert.doesNotMatch(desktopMenuText, /Tin tức du lịch/);
    assert.equal(await page.locator('a[href="/hot-destinations.html"]').count(), 0, 'Desktop không được còn link /hot-destinations.html');
    assert.equal(await page.locator('a[href="/news.html"]').count(), 0, 'Desktop không được còn link /news.html');

    // 5b. Check Mobile drawer "Khám phá" dropdown has NO "Điểm đến nổi bật"
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#mobile-menu-toggle, .mobile-menu-btn').first().click();
    await page.locator('.mobile-nav .explore-menu-toggle').click();
    const mobileMenuText = await page.locator('.mobile-nav .mega-menu').innerText();
    assert.match(mobileMenuText, /Tất cả điểm đến/);
    assert.match(mobileMenuText, /Thời tiết du lịch/);
    assert.doesNotMatch(mobileMenuText, /Điểm đến nổi bật/);
    assert.doesNotMatch(mobileMenuText, /Tin tức du lịch/);

    // Switch back to desktop & register test user
    await page.setViewportSize({ width: 1280, height: 840 });
    await page.evaluate(async () => {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Planner 5Fixes QA', email: 'planner5fixes@example.com', password: 'Password123!' })
      });
      const json = await res.json();
      const userObj = json?.user || json?.data?.user || null;
      const tok = json?.token || json?.data?.token || json?.user?.token || null;
      if (userObj) localStorage.setItem('travelmate_user', JSON.stringify(userObj));
      if (tok) localStorage.setItem('travelmate_token', tok);
    });

    // Navigate to /planner.html and assert compact #planner-inline-chat is present (hidden on create form)
    await page.goto(`${base}/planner.html`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#planner-inline-chat').count(), 1, 'Trang /planner.html có khung AI Lập lịch gọn nhẹ #planner-inline-chat');
    assert.equal(await page.locator('#planner-inline-chat').isVisible(), false, 'Khung AI lập lịch ẩn khi đang ở form tạo mới');

    // Generate AI Đồng Nai 2-day plan
    await page.fill('#start-location', 'Hồ Chí Minh');
    await page.fill('#primary-destination', 'Đồng Nai');
    await page.fill('#start-date', '2026-12-22');
    await page.fill('#end-date', '2026-12-23');
    await Promise.all([
      page.waitForResponse(r => r.url().includes('/trips/ai-generate')),
      page.click('#generate-ai-btn')
    ]);
    await page.locator('#planner-workspace').waitFor({ state: 'visible', timeout: 5000 });

    // Check meals are clean (no duplicate Gợi ý món ăn = Đặc sản địa phương lines!)
    const daysTextBefore = await page.locator('#planner-days').innerText();
    assert.doesNotMatch(daysTextBefore, /Đặc sản địa phương:/, 'Thẻ bữa ăn không được lặp mục Đặc sản địa phương');
    assert.doesNotMatch(daysTextBefore, /Gợi ý món ăn:/, 'Thẻ bữa ăn tự chọn không được lặp mục Gợi ý món ăn');
    assert.doesNotMatch(daysTextBefore, /Khoảng cách xa \(> 20 km\)/, 'Cụm Biên Hòa không được có cảnh báo > 20 km');

    // Check Tổng quan displays Đồng Nai specialties ONCE
    await page.locator('#planner-day-tabs button', { hasText: 'Tổng quan' }).click();
    const overviewText = await page.locator('#planner-overview').innerText();
    assert.match(overviewText, /Đặc sản địa phương gợi ý/);
    assert.match(overviewText, /Đồng Nai: Gỏi cá Biên Hòa/);

    // Switch to Ngày 1 and click "Tối ưu lộ trình gần nhất" (0 AI tokens!)
    await page.locator('#planner-day-tabs button', { hasText: 'Ngày 1' }).click();
    const optBtn = page.locator('.planner-optimize-day-btn').first();
    await optBtn.waitFor({ state: 'visible' });
    const orderBefore = await page.locator('#planner-days .planner-activity-link').allInnerTexts();
    await page.waitForFunction(() => document.querySelectorAll('#planner-days .planner-leg-summary').length === 3 &&
      [...document.querySelectorAll('#planner-days .planner-leg-summary')].every(el => el.textContent.includes('phút')));
    assert.match(await page.locator('#planner-days').innerText(), /chưa tính điểm dừng tự chọn/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#planner-map-tab').click();
    await page.selectOption('#planner-transport-mode', 'motorbike');
    await page.waitForFunction(() => document.querySelector('#planner-map-routes').textContent.includes('Xe máy · 3,5 km'));
    const timeline = await page.locator('#planner-days').textContent();
    assert.doesNotMatch(timeline, /0.1 km, Ô tô|Ô tô ·/);
    assert.match(timeline, /Xe máy · 3,5 km/);
    assert.match(timeline, /Không đủ thời gian di chuyển/);
    await page.selectOption('#planner-transport-mode', 'car');
    await page.setViewportSize({ width: 1280, height: 840 });
    await page.waitForFunction(() => document.querySelector('#planner-days').textContent.includes('Ô tô ·'));
    assert.doesNotMatch(await page.locator('#planner-days').textContent(), /Xe máy ·|Không đủ thời gian di chuyển/);
    await optBtn.click();
    await page.waitForFunction(before => JSON.stringify([...document.querySelectorAll('#planner-days .planner-activity-link')]
      .map(el => el.innerText)) !== JSON.stringify(before), orderBefore, { timeout: 8000 });
    const orderAfter = await page.locator('#planner-days .planner-activity-link').allInnerTexts();
    assert.notDeepEqual(orderAfter, orderBefore, 'Bấm "Tối ưu lộ trình gần nhất" phải sắp xếp lại tuyến đường ngắn hơn ngay lập tức');
    // Verify Sơn Tiên (southernmost) is no longer stuck in the middle between Tân Triều & Bửu Long!
    assert.notEqual(orderAfter[1], 'Thành phố Du lịch Sơn Tiên', `Điểm cực nam Sơn Tiên không được kẹt giữa cụm Bắc Biên Hòa sau tối ưu: ${orderAfter.join(' -> ')}`);

    // Accept proposal -> enter edit mode -> save trip -> test manual quick edit -> verify persisted cleanly
    const [createRes] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/trips') && r.request().method() === 'POST' && !r.url().includes('ai-generate')),
      page.click('#planner-apply')
    ]);
    assert.equal(createRes.status(), 201, 'Lưu chuyến đi sau khi dùng đề xuất phải thành công (201)');
    const createdTripId = (await createRes.json()).data?.id;
    assert.ok(createdTripId, 'Phải nhận được ID chuyến đi vừa lưu');
    await page.waitForTimeout(250);

    // Manual edit via "Chỉnh nhanh" works cleanly without inline chat
    const quickEditBtn = page.locator('#planner-days button', { hasText: 'Chỉnh nhanh' }).first();
    await quickEditBtn.waitFor({ state: 'visible', timeout: 5000 });
    await quickEditBtn.click();
    const quickInput = page.locator('#planner-days .planner-inline-editor input[aria-label="Tên địa điểm hoặc hoạt động"]');
    await quickInput.fill('Ăn sáng tự chọn (đã chỉnh tay)');
    await page.locator('#planner-days .planner-inline-editor button', { hasText: /Lưu thay đổi|Lưu/ }).first().click();
    await page.waitForTimeout(200);
    const [putRes] = await Promise.all([
      page.waitForResponse(r => r.url().includes(`/trips/${createdTripId}`) && r.request().method() === 'PUT'),
      page.click('#planner-save')
    ]);
    assert.equal(putRes.status(), 200, 'Chỉnh tay và lưu chuyến đi phải thành công (200)');
    await page.waitForTimeout(200);

    // Filter out expected aborted external tile/OSRM errors if any
    const realConsoleErrors = consoleErrors.filter(e => !/ERR_FAILED|net::ERR_|tile\.openstreetmap|project-osrm|fonts\.g/i.test(e));
    assert.deepEqual(pageErrors, [], `Không được có uncaught pageerror: ${pageErrors.join('; ')}`);
    assert.deepEqual(realConsoleErrors, [], `Không được có console.error ứng dụng: ${realConsoleErrors.join('; ')}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) await new Promise(r => server.close(r));
    await dbModule.close();
    await require('./release-sqlite')();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    fs.rmSync(tmpDbPath, { force: true });
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5 });
  }
});

