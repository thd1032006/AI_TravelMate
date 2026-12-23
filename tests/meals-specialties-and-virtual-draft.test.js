'use strict';
/**
 * tests/meals-specialties-and-virtual-draft.test.js
 * Verifies all 4 critical fixes:
 * 1. Province-locked meal venues, dishes & specialties (e.g. Nghệ An -> Hà Nội NEVER leaks Nghệ An specialties onto Hà Nội restaurants)
 * 2. Strict separation of "Đặc sản địa phương" vs "Gợi ý món ăn" (places without verified specialty data show NO specialty block)
 * 3. Arrival-aware Sáng – Trưa – Tối meal timeline (midday arrival -> Trưa+Tối; afternoon arrival -> Tối; early arrival & full stay day -> Sáng+Trưa+Tối)
 * 4. Virtual proposal persistence when navigating to Cộng đồng (/community.html) and returning to /planner.html (plus explicit clear on cancel/save)
 */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require('playwright');

const { validateAndRepairSchedule } = require('../backend/services/itinerary-rules.service');
const { getMealRecommendedDishes, getVerifiedLocalSpecialties } = require('../backend/services/culinary.service');

const NGHE_AN_AND_HANOI_CULINARY = [
  {
    destinationId: 16,
    destinationName: 'Nghệ An',
    specialties: [
      { specialty_id: 'sp-na-1', name: 'Cháo lươn xứ Nghệ', destination_id: 16, destinationName: 'Nghệ An', food_role: 'main_meal' },
      { specialty_id: 'sp-na-2', name: 'Súp lươn cay Nghệ An', destination_id: 16, destinationName: 'Nghệ An', food_role: 'main_meal' },
      { specialty_id: 'sp-na-3', name: 'Bánh mướt Diễn Châu', destination_id: 16, destinationName: 'Nghệ An', food_role: 'main_meal' }
    ],
    venues: [
      {
        venue_id: 'v-na-1', name: 'Cháo Lươn Bà Liễu', destination_id: 16, destinationName: 'Nghệ An',
        address: '87 Mai Hắc Đế, TP. Vinh, Nghệ An', lat: 18.6861, lng: 105.6801, coord_status: 'verified',
        opening_hours: '06:00 - 21:00', main_dish: 'Cháo lươn xứ Nghệ', meal_slots_json: '["breakfast","lunch","dinner"]'
      }
    ]
  },
  {
    destinationId: 1,
    destinationName: 'Hà Nội',
    specialties: [
      { specialty_id: 'sp-hn-1', name: 'Phở bò Hà Nội', destination_id: 1, destinationName: 'Hà Nội', food_role: 'main_meal' },
      { specialty_id: 'sp-hn-2', name: 'Bún chả Hà Nội', destination_id: 1, destinationName: 'Hà Nội', food_role: 'main_meal' },
      { specialty_id: 'sp-hn-3', name: 'Chả cá Lã Vọng', destination_id: 1, destinationName: 'Hà Nội', food_role: 'main_meal' }
    ],
    venues: [
      {
        venue_id: 'v-hn-1', name: 'Phở Gia Truyền Bát Đàn', destination_id: 1, destinationName: 'Hà Nội',
        address: '49 Bát Đàn, Hoàn Kiếm, Hà Nội', lat: 21.0332, lng: 105.8468, coord_status: 'verified',
        opening_hours: '06:00 - 10:00 & 18:00 - 20:30', main_dish: 'Phở bò Hà Nội', meal_slots_json: '["breakfast","dinner"]'
      },
      {
        venue_id: 'v-hn-2', name: 'Bún chả Hương Liên', destination_id: 1, destinationName: 'Hà Nội',
        address: '24 Lê Văn Hưu, Hai Bà Trưng, Hà Nội', lat: 21.0181, lng: 105.8534, coord_status: 'verified',
        opening_hours: '08:00 - 20:00', main_dish: 'Bún chả Hà Nội', meal_slots_json: '["lunch","dinner"]'
      },
      {
        venue_id: 'v-hn-3', name: 'Chả Cá Thăng Long', destination_id: 1, destinationName: 'Hà Nội',
        address: '6B Đường Thành, Hoàn Kiếm, Hà Nội', lat: 21.0321, lng: 105.8459, coord_status: 'verified',
        opening_hours: '10:30 - 21:30', main_dish: 'Chả cá Lã Vọng', meal_slots_json: '["lunch","dinner"]'
      }
    ]
  }
];

test('1 & 2: Quán ở Hà Nội TUYỆT ĐỐI không gợi ý đặc sản Nghệ An + tách bạch Gợi ý món ăn vs Đặc sản địa phương', () => {
  // Scenario A: Trip Nghệ An -> Hà Nội (Nghệ An is FIRST in culinaryByLeg!)
  const days = [
    {
      day: 1,
      destinations: ['Hà Nội'],
      activities: [
        { id: 't1', time: '07:30 - 11:00', start_time: '07:30', end_time: '11:00', place: 'Di chuyển từ Nghệ An đến Hà Nội', title: 'Di chuyển từ Nghệ An đến Hà Nội', type: 'transport', transport: 'Máy bay' },
        { id: 's1', time: '14:00 - 16:30', start_time: '14:00', end_time: '16:30', place: 'Hồ Hoàn Kiếm và Đền Ngọc Sơn', title: 'Hồ Hoàn Kiếm', type: 'sightseeing', lat: 21.0287, lng: 105.8524, address: 'Hoàn Kiếm, Hà Nội' }
      ]
    },
    {
      day: 2,
      destinations: ['Hà Nội'],
      activities: [
        { id: 's2', time: '08:30 - 10:30', start_time: '08:30', end_time: '10:30', place: 'Văn Miếu – Quốc Tử Giám', title: 'Văn Miếu', type: 'sightseeing', lat: 21.0276, lng: 105.8355, address: 'Đống Đa, Hà Nội' },
        { id: 's3', time: '14:00 - 16:30', start_time: '14:00', end_time: '16:30', place: 'Hoàng thành Thăng Long', title: 'Hoàng thành Thăng Long', type: 'sightseeing', lat: 21.0352, lng: 105.8403, address: 'Ba Đình, Hà Nội' }
      ]
    }
  ];

  const repaired = validateAndRepairSchedule(days, {
    plan: {
      startingLocation: 'Nghệ An',
      destination: 'Hà Nội',
      destinations: [{ name: 'Hà Nội', id: 1 }],
      transportMode: 'plane',
      intraCityTransportMode: 'car',
      participants: 2
    },
    culinaryByLeg: NGHE_AN_AND_HANOI_CULINARY
  });

  const allHanoiMeals = repaired.days.flatMap(d => d.activities).filter(a => a.type === 'food');
  assert.ok(allHanoiMeals.length >= 4, `Phải có đủ bữa ăn Hà Nội, thực tế ${allHanoiMeals.length}`);
  for (const meal of allHanoiMeals) {
    assert.equal(meal.destinationName, 'Hà Nội', `Bữa "${meal.place}" phải gắn đúng Hà Nội`);
    const combinedText = [
      meal.place,
      meal.address,
      ...(meal.recommendedDishes || []),
      ...(meal.localSpecialties || [])
    ].join(' ');
    assert.doesNotMatch(combinedText, /lươn|bánh mướt|Nghệ An|Vinh/i, `Bữa "${meal.place}" ở Hà Nội KHÔNG được dính đặc sản Nghệ An: ${combinedText}`);
    assert.ok(Array.isArray(meal.recommendedDishes) && meal.recommendedDishes.length >= 1, 'Phải có Gợi ý món ăn');
    assert.equal(meal.localSpecialties, undefined, 'Không lặp lại mục Đặc sản địa phương trên từng thẻ bữa ăn');
  }
  const hanoiTripSpecs = (repaired.tripLocalSpecialties || []).find(s => /Hà Nội/i.test(s.province));
  assert.ok(hanoiTripSpecs && hanoiTripSpecs.dishes.length >= 1, 'Hà Nội có đặc sản xác minh nên hiển thị 1 lần ở Tổng quan chuyến đi (tripLocalSpecialties)');
  assert.doesNotMatch(hanoiTripSpecs.dishes.join(' '), /lươn|bánh mướt|Nghệ An/i);

  // Scenario B: Province WITHOUT verified specialty records in culinaryByLeg (e.g. Khu vực chưa có dữ liệu đặc sản)
  const noSpecCulinary = [
    {
      destinationId: 16,
      destinationName: 'Nghệ An',
      specialties: NGHE_AN_AND_HANOI_CULINARY[0].specialties,
      venues: []
    },
    {
      destinationId: 99,
      destinationName: 'Khu vực thử nghiệm không có đặc sản',
      specialties: [], // NO specialty data!
      venues: []
    }
  ];
  const noSpecDay = [{
    day: 1,
    destinations: ['Khu vực thử nghiệm không có đặc sản'],
    activities: [
      { id: 'x1', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', place: 'Điểm tham quan A', title: 'Điểm tham quan A', type: 'sightseeing', lat: 21.0, lng: 105.0 },
      { id: 'x2', time: '14:00 - 16:30', start_time: '14:00', end_time: '16:30', place: 'Điểm tham quan B', title: 'Điểm tham quan B', type: 'sightseeing', lat: 21.01, lng: 105.01 }
    ]
  }];
  const noSpecRepaired = validateAndRepairSchedule(noSpecDay, {
    plan: { destination: 'Khu vực thử nghiệm không có đặc sản', transportMode: 'car' },
    culinaryByLeg: noSpecCulinary
  });
  const noSpecMeals = noSpecRepaired.days[0].activities.filter(a => a.type === 'food');
  assert.ok(noSpecMeals.length >= 2);
  for (const m of noSpecMeals) {
    assert.equal(m.localSpecialties, undefined, 'Nơi không có dữ liệu đặc sản TUYỆT ĐỐI không được hiện mục Đặc sản địa phương');
    assert.ok(Array.isArray(m.recommendedDishes) && m.recommendedDishes.length >= 1, 'Vẫn phải có Gợi ý món ăn thông thường phù hợp buổi');
    assert.doesNotMatch(m.recommendedDishes.join(' '), /lươn|bánh mướt|đặc sản địa phương theo mùa/i, 'Không mượn đặc sản vùng khác hay bịa placeholder đặc sản');
  }

  // Direct unit check on getVerifiedLocalSpecialties vs getMealRecommendedDishes
  assert.deepEqual(
    getVerifiedLocalSpecialties({ destinationName: 'Quảng Bình Test', specialties: NGHE_AN_AND_HANOI_CULINARY[0].specialties }),
    [],
    'getVerifiedLocalSpecialties không bao giờ mượn đặc sản tỉnh khác'
  );
  const breakfastDishes = getMealRecommendedDishes({ destinationName: 'Khu vực không rõ', mealSlot: 'breakfast', specialties: [] });
  assert.ok(breakfastDishes.length >= 2 && breakfastDishes.some(d => /phở|bún|bánh/i.test(d)));
});

test('3: Timeline ăn uống Sáng – Trưa – Tối chuẩn theo giờ đến & ngày ở trọn tại địa phương', () => {
  // 3a. Arrival at midday (11:15) -> SKIP breakfast, include Lunch + Dinner
  const middayArrival = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Hà Nội'],
    activities: [
      { id: 't1', time: '07:30 - 11:15', start_time: '07:30', end_time: '11:15', place: 'Di chuyển từ Nghệ An đến Hà Nội', type: 'transport', transport: 'Máy bay' },
      // Even if LLM mistakenly added an early breakfast in Hà Nội at 08:00 before arrival, it MUST be removed!
      { id: 'bad-bf', time: '08:00 - 08:45', start_time: '08:00', end_time: '08:45', place: 'Phở Gia Truyền Bát Đàn', address: '49 Bát Đàn, Hà Nội', type: 'food', mealSlot: 'breakfast' },
      { id: 's1', time: '14:30 - 17:00', start_time: '14:30', end_time: '17:00', place: 'Hồ Hoàn Kiếm', type: 'sightseeing', lat: 21.0287, lng: 105.8524 }
    ]
  }], {
    plan: { startingLocation: 'Nghệ An', destination: 'Hà Nội', destinations: [{ name: 'Hà Nội', id: 1 }], transportMode: 'plane' },
    culinaryByLeg: NGHE_AN_AND_HANOI_CULINARY
  });
  const slotsMidday = middayArrival.days[0].activities.filter(a => a.type === 'food').map(a => a.mealSlot);
  assert.equal(slotsMidday.includes('breakfast'), false, 'Đến nơi lúc 11:15 phải BỎ qua bữa sáng tại điểm đến');
  assert.equal(slotsMidday.includes('lunch'), true, 'Đến nơi lúc 11:15 phải có bữa Trưa');
  assert.equal(slotsMidday.includes('dinner'), true, 'Đến nơi lúc 11:15 phải có bữa Tối');

  // 3b. Arrival in afternoon (14:30) -> SKIP breakfast & lunch, include Dinner ONLY
  const afternoonArrival = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Hà Nội'],
    activities: [
      { id: 't1', time: '12:30 - 14:30', start_time: '12:30', end_time: '14:30', place: 'Di chuyển từ Nghệ An đến Hà Nội', type: 'transport', transport: 'Máy bay' },
      { id: 's1', time: '15:30 - 17:30', start_time: '15:30', end_time: '17:30', place: 'Hồ Hoàn Kiếm', type: 'sightseeing', lat: 21.0287, lng: 105.8524 }
    ]
  }], {
    plan: { startingLocation: 'Nghệ An', destination: 'Hà Nội', destinations: [{ name: 'Hà Nội', id: 1 }], transportMode: 'plane' },
    culinaryByLeg: NGHE_AN_AND_HANOI_CULINARY
  });
  const slotsAfternoon = afternoonArrival.days[0].activities.filter(a => a.type === 'food').map(a => a.mealSlot);
  assert.equal(slotsAfternoon.includes('breakfast'), false, 'Đến nơi lúc 14:30 phải BỎ qua bữa sáng');
  assert.equal(slotsAfternoon.includes('lunch'), false, 'Đến nơi lúc 14:30 phải BỎ qua bữa trưa');
  assert.equal(slotsAfternoon.includes('dinner'), true, 'Đến nơi lúc 14:30 phải có bữa Tối');

  // 3c. Early morning arrival (08:00) -> FULL Sáng + Trưa + Tối
  const earlyArrival = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Hà Nội'],
    activities: [
      { id: 't1', time: '06:30 - 08:00', start_time: '06:30', end_time: '08:00', place: 'Bay từ Nghệ An đến Hà Nội', type: 'transport', transport: 'Máy bay' },
      { id: 's1', time: '09:30 - 11:30', start_time: '09:30', end_time: '11:30', place: 'Hồ Hoàn Kiếm', type: 'sightseeing', lat: 21.0287, lng: 105.8524 },
      { id: 's2', time: '14:30 - 17:00', start_time: '14:30', end_time: '17:00', place: 'Văn Miếu', type: 'sightseeing', lat: 21.0276, lng: 105.8355 }
    ]
  }], {
    plan: { startingLocation: 'Nghệ An', destination: 'Hà Nội', destinations: [{ name: 'Hà Nội', id: 1 }], transportMode: 'plane' },
    culinaryByLeg: NGHE_AN_AND_HANOI_CULINARY
  });
  const slotsEarly = earlyArrival.days[0].activities.filter(a => a.type === 'food').map(a => a.mealSlot);
  assert.equal(slotsEarly.includes('breakfast'), true, 'Đến nơi sớm trước 09:00 phải có bữa Sáng');
  assert.equal(slotsEarly.includes('lunch'), true, 'Đến nơi sớm trước 09:00 phải có bữa Trưa');
  assert.equal(slotsEarly.includes('dinner'), true, 'Đến nơi sớm trước 09:00 phải có bữa Tối');

  // 3d. Full staying day at destination -> MANDATORY Sáng (07:00-08:30) + Trưa (11:30-13:00) + Tối (18:30-20:00)
  const fullStay = validateAndRepairSchedule([
    {
      day: 1,
      destinations: ['Hà Nội'],
      activities: [
        { id: 't1', time: '07:30 - 11:00', start_time: '07:30', end_time: '11:00', place: 'Di chuyển từ Nghệ An đến Hà Nội', type: 'transport', transport: 'Máy bay' },
        { id: 's1', time: '14:30 - 17:00', start_time: '14:30', end_time: '17:00', place: 'Hồ Hoàn Kiếm', type: 'sightseeing', lat: 21.0287, lng: 105.8524 }
      ]
    },
    {
      day: 2,
      destinations: ['Hà Nội'],
      activities: [
        { id: 's2', time: '08:30 - 10:30', start_time: '08:30', end_time: '10:30', place: 'Văn Miếu – Quốc Tử Giám', type: 'sightseeing', lat: 21.0276, lng: 105.8355 },
        { id: 's3', time: '14:00 - 16:30', start_time: '14:00', end_time: '16:30', place: 'Hoàng thành Thăng Long', type: 'sightseeing', lat: 21.0352, lng: 105.8403 }
      ]
    },
    {
      day: 3,
      destinations: ['Hà Nội'],
      activities: [
        { id: 's4', time: '08:30 - 10:30', start_time: '08:30', end_time: '10:30', place: 'Phố cổ Hà Nội', type: 'sightseeing', lat: 21.0338, lng: 105.8501 }
      ]
    }
  ], {
    plan: { startingLocation: 'Nghệ An', destination: 'Hà Nội', destinations: [{ name: 'Hà Nội', id: 1 }], transportMode: 'plane', departureWindow: 'noon' },
    culinaryByLeg: NGHE_AN_AND_HANOI_CULINARY
  });
  const day2Meals = fullStay.days[1].activities.filter(a => a.type === 'food');
  const day2Slots = day2Meals.map(a => a.mealSlot);
  assert.equal(day2Slots.includes('breakfast'), true, 'Ngày ở trọn phải có bữa Sáng');
  assert.equal(day2Slots.includes('lunch'), true, 'Ngày ở trọn phải có bữa Trưa');
  assert.equal(day2Slots.includes('dinner'), true, 'Ngày ở trọn phải có bữa Tối');
  const bf = day2Meals.find(a => a.mealSlot === 'breakfast');
  assert.ok(bf.start_time >= '06:30' && bf.end_time <= '08:30', `Bữa sáng ngày ở trọn phải hợp lý trước giờ tham quan (${bf.time})`);
});

test('4: Giữ nguyên bộ lịch ảo đang tạo khi chuyển sang tab Cộng đồng (/community.html) rồi quay lại /planner.html & hiển thị đúng mục Đặc sản riêng', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-virtual-draft-'));
  const tmpDbPath = path.join(tmpDir, 'test.db');
  const source = require('../database/db').openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true });
  try { await source.backup(tmpDbPath); } finally { source.close(); }

  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  process.env.TRAVEL_TRIP_DB_PATH = tmpDbPath;
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';

  const dbModule = require('../database/db');
  dbModule.close();
  await dbModule.initSchema();

  let server;
  let browser;
  try {
    const express = require('express');
    const app = express();
    app.use(express.json({ limit: '10mb' }));
    app.use('/css/pages', express.static(path.join(__dirname, '../public/css/07-pages')));
    app.use(express.static(path.join(__dirname, '../public')));
    app.use(['/api/auth', '/api/v1/auth'], require('../api/routes/auth.db').router);
    app.use(['/api/destinations', '/api/v1/destinations'], require('../api/routes/destinations.db'));
    app.use(['/api/community', '/api/v1/community'], require('../api/routes/community.db'));
    app.use(['/api/notifications', '/api/v1/notifications'], require('../api/routes/notifications.db'));
    app.use(['/api/travel-data', '/api/v1/travel-data'], require('../api/routes/travel-data.db'));
    app.use('/api/v1/culinary', require('../api/routes/culinary.db'));
    app.use(['/api/places', '/api/v1/places'], require('../api/routes/places.db'));

    // Mock AI generate endpoint returning a 2-day virtual proposal with BOTH a specialty-bearing Hanoi meal AND a non-specialty meal
    app.post(['/api/trips/ai-generate', '/api/v1/trips/ai-generate'], (req, res) => {
      return res.json({
        success: true,
        data: {
          title: 'Nghệ An → Hà Nội · 2 ngày 1 đêm',
          destination: 'Hà Nội',
          startingLocation: 'Nghệ An',
          duration: 2,
          isAiGenerated: true,
          summary: 'Lịch ảo thử nghiệm giữ trạng thái qua chuyển tab.',
          assumptions: ['Thử nghiệm lưu nháp lịch ảo'],
          tripLocalSpecialties: [
            { province: 'Hà Nội', destinationId: 1, dishes: ['Phở bò Hà Nội', 'Bún chả Hà Nội'] }
          ],
          days: [
            {
              id: 'day-1', day: 1, date: '2026-12-20', destinations: ['Hà Nội'],
              activities: [
                { id: 'act-1', time: '12:00 - 13:00', place: 'Bún chả Hương Liên', title: 'Ăn trưa tại Bún chả Hương Liên', type: 'food', mealSlot: 'lunch', isFamousVenue: true, showOnMap: false, mainDish: 'Bún chả Hà Nội', address: '24 Lê Văn Hưu, Hà Nội', recommendedDishes: ['Bún chả Hà Nội', 'Nem cua bể'] },
                { id: 'act-2', time: '14:30 - 16:30', place: 'Hồ Hoàn Kiếm', title: 'Hồ Hoàn Kiếm', type: 'sightseeing', lat: 21.0287, lng: 105.8524, address: 'Hoàn Kiếm, Hà Nội' }
              ]
            },
            {
              id: 'day-2', day: 2, date: '2026-12-21', destinations: ['Hà Nội'],
              activities: [
                { id: 'act-3', time: '07:30 - 08:15', place: 'Ăn sáng tự chọn', title: 'Ăn sáng tự chọn', type: 'food', mealSlot: 'breakfast', isFamousVenue: false, showOnMap: false, recommendedDishes: ['Phở hoặc bún nước nóng', 'Bánh cuốn'] },
                { id: 'act-4', time: '09:00 - 11:00', place: 'Văn Miếu – Quốc Tử Giám', title: 'Văn Miếu – Quốc Tử Giám', type: 'sightseeing', lat: 21.0276, lng: 105.8355, address: 'Đống Đa, Hà Nội' }
              ]
            }
          ]
        }
      });
    });

    server = await new Promise(resolve => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();

    // Register a test user inside the browser context so session cookie + localStorage match real user login
    await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
    const token = await page.evaluate(async () => {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Virtual Draft Tester', email: 'virtualdraft@example.com', password: 'Password123!' })
      });
      const json = await res.json();
      if (json?.user) {
        localStorage.setItem('travelmate_user', JSON.stringify(json.user));
        if (json.user.token) localStorage.setItem('travelmate_token', json.user.token);
      }
      return json?.user?.token || json?.token || json?.data?.token || null;
    });
    assert.ok(token, 'Phải đăng ký được tài khoản test');

    // 1. Go to /planner.html and generate virtual proposal
    await page.goto(`${base}/planner.html`, { waitUntil: 'networkidle' });
    await page.fill('#start-location', 'Nghệ An');
    await page.fill('#primary-destination', 'Hà Nội');
    await page.fill('#start-date', '2026-12-20');
    await page.fill('#end-date', '2026-12-21');
    await Promise.all([
      page.waitForResponse(r => r.url().includes('/trips/ai-generate')),
      page.click('#generate-ai-btn')
    ]);
    await page.locator('#planner-workspace').waitFor({ state: 'visible', timeout: 5000 });

    // Verify meal cards are clean (NO duplicated "Gợi ý món ăn" = "Đặc sản địa phương" on meal cards),
    // famous venue shows address + Google Maps + main dish, and verified specialties appear ONCE in Tổng quan!
    const day1CardText = await page.locator('[data-activity-id="act-1"]').innerText();
    assert.match(day1CardText, /Quán ăn nổi tiếng/, 'Quán nổi tiếng hiển thị nhãn Quán ăn nổi tiếng');
    assert.match(day1CardText, /24 Lê Văn Hưu, Hà Nội/, 'Quán nổi tiếng hiển thị địa chỉ cụ thể');
    assert.match(day1CardText, /Món chính: Bún chả Hà Nội/, 'Quán nổi tiếng hiển thị món chính gọn gàng');
    assert.doesNotMatch(day1CardText, /Đặc sản địa phương:/, 'Không lặp mục Đặc sản địa phương trên thẻ bữa ăn');
    const day2CardText = await page.locator('[data-activity-id="act-3"]').innerText();
    assert.match(day2CardText, /Ăn sáng tự chọn/, 'Bữa sáng thường hiển thị dạng tự chọn gọn nhẹ');
    assert.doesNotMatch(day2CardText, /Đặc sản địa phương:/, 'Không hiển thị mục Đặc sản địa phương trên thẻ bữa ăn');
    assert.doesNotMatch(day2CardText, /Gợi ý món ăn:/, 'Không nhồi lặp dòng Gợi ý món ăn trên thẻ bữa ăn tự chọn');

    // Check Tổng quan tab renders verified local specialties ONCE cleanly
    await page.locator('#planner-day-tabs button', { hasText: 'Tổng quan' }).click();
    await page.waitForTimeout(150);
    const overviewText = await page.locator('#planner-overview').innerText();
    assert.match(overviewText, /Đặc sản địa phương gợi ý/, 'Phần Tổng quan phải hiển thị gọn mục Đặc sản địa phương gợi ý 1 lần');
    assert.match(overviewText, /Hà Nội: Phở bò Hà Nội, Bún chả Hà Nội/);

    // Switch active tab to Ngày 2
    await page.locator('#planner-day-tabs button', { hasText: 'Ngày 2' }).click();
    await page.waitForTimeout(200);

    // 2. Navigate away to Cộng đồng (/community.html) via navbar link!
    await page.goto(`${base}/community.html`, { waitUntil: 'networkidle' });
    assert.match(page.url(), /community\.html/);

    // 3. Navigate BACK to /planner.html (clean URL without ?local=!)
    await page.goto(`${base}/planner.html`, { waitUntil: 'networkidle' });
    await page.locator('#planner-workspace').waitFor({ state: 'visible', timeout: 5000 });
    const restoredTitle = await page.locator('#planner-title').innerText();
    assert.match(restoredTitle, /Nghệ An → Hà Nội/, 'Quay lại từ Cộng đồng phải khôi phục đúng bộ lịch ảo đang tạo');
    const day2Active = await page.locator('#planner-day-tabs button', { hasText: 'Ngày 2' }).getAttribute('aria-pressed');
    assert.equal(day2Active, 'true', 'Phải khôi phục đúng tab Ngày 2 đang xem trước khi chuyển trang');
    const restoredBody = await page.locator('#planner-days').innerText();
    assert.match(restoredBody, /Văn Miếu/, 'Phải giữ nguyên toàn bộ hoạt động trong bộ lịch ảo');

    // 4. Reload (F5) also preserves the virtual proposal
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#planner-workspace').waitFor({ state: 'visible', timeout: 5000 });
    assert.match(await page.locator('#planner-title').innerText(), /Nghệ An → Hà Nội/);

    // 5. Explicitly clicking "Quay lại" (#planner-back) clears the virtual draft!
    await page.click('#planner-back');
    await page.locator('#planner-create').waitFor({ state: 'visible', timeout: 5000 });
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#planner-create').isVisible(), true, 'Sau khi hủy/quay lại form, reload không khôi phục lịch ảo đã hủy');
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) await new Promise(r => server.close(r));
    await dbModule.close();
    await require('./release-sqlite')();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});


test('Đổi ngày, giữ quán, ảnh và ID hoạt động qua vòng lưu và đọc lại', () => {
  const model = require('../public/js/planner-model');
  const {tripFields,tripDays} = require('../api/services/trip-planner.db');
  const meal = {id:'meal-1',type:'food',placeId:'venue:tt:a-khanh',title:'A Khánh',lat:9.602906,lng:105.960186,
    address:'616 QL1A',showOnMap:true,locationStatus:'verified',menuVerified:true};
  const temple = {id:'temple',type:'sightseeing',title:'Chùa Chén Kiểu',placeId:'poi:cantho:chua-chen-kieu',imageUrl:'/images/travel-20261223/chen-kieu.jpg'};
  const days = [{id:'one',day:1,activities:[meal,temple]},{id:'two',day:2,activities:[]}];
  const moved = model.move(days,'one',meal.id,'two',0);
  const reopened = tripDays(tripFields({title:'Sóc Trăng',destination:'Cần Thơ',days:moved}));
  assert.deepEqual(reopened[1].activities[0],meal);
  assert.equal(reopened[0].activities[0].imageUrl,temple.imageUrl);
  assert.equal(days[0].activities.length,2);
});
