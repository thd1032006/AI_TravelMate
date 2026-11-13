'use strict';
const express = require('express');
const router = express.Router();

let trips = [
  {
    id: 1,
    userId: 1,
    title: 'Khám phá Đà Lạt 4N3Đ - Thành phố sương mù',
    destination: 'Đà Lạt',
    destinationId: 1,
    startingLocation: 'TP. Hồ Chí Minh',
    coverImage: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=800&q=80',
    startDate: '2026-12-01',
    endDate: '2026-12-04',
    duration: 4,
    totalBudget: 4500000,
    status: 'upcoming',
    isPublic: true,
    participants: 2,
    travelStyle: 'Nghỉ dưỡng & Khám phá',
    travelPace: 'Cân bằng',
    interests: ['Thiên nhiên', 'Ẩm thực', 'Chụp ảnh', 'Cà phê'],
    notes: 'Ưu tiên các quán cà phê ngắm hoàng hôn và điểm tham quan thiên nhiên.',
    days: [
      {
        day: 1,
        date: '2026-12-01',
        title: 'Check-in & Dạo quanh trung tâm thành phố',
        activities: [
          { id: 101, time: '08:00', place: 'Sân bay Liên Khương', description: 'Đến Đà Lạt, di chuyển về trung tâm bằng shuttle bus', type: 'transport', estimatedCost: 100000, transport: 'Xe buýt/Taxi', lat: 11.7511, lng: 108.3744 },
          { id: 102, time: '10:30', place: 'Khách sạn Colline Đà Lạt', description: 'Gửi hành lý và thưởng thức ly trà atiso chào đón', type: 'accommodation', estimatedCost: 1200000, transport: 'Taxi', lat: 11.9424, lng: 108.4373 },
          { id: 103, time: '12:00', place: 'Tiệm Bánh Mì Cối Xay Gió', description: 'Ăn trưa nhẹ nhàng với bánh mì xíu mại nổi tiếng', type: 'food', estimatedCost: 50000, transport: 'Đi bộ', lat: 11.9419, lng: 108.4358 },
          { id: 104, time: '14:30', place: 'Hồ Xuân Hương & Quảng trường Lâm Viên', description: 'Đi dạo ngắm hoa dã quỳ, chụp ảnh tại nụ hoa Atiso khổng lồ', type: 'sightseeing', estimatedCost: 0, transport: 'Đi bộ', lat: 11.9392, lng: 108.4442 },
          { id: 105, time: '18:30', place: 'Lẩu Bò Ba Toa Nhà Gỗ', description: 'Thưởng thức nồi lẩu bò nghi ngút khói giữa tiết trời se lạnh 16°C', type: 'food', estimatedCost: 200000, transport: 'Taxi', lat: 11.9388, lng: 108.4305 },
          { id: 106, time: '20:30', place: 'Chợ Đêm Đà Lạt', description: 'Dạo chợ âm phủ, ăn bánh tráng nướng và uống sữa đậu nành nóng', type: 'shopping', estimatedCost: 100000, transport: 'Đi bộ', lat: 11.9427, lng: 108.4362 }
        ]
      },
      {
        day: 2,
        date: '2026-12-02',
        title: 'Săn mây Cầu Đất & Thác Datanla kỳ vĩ',
        activities: [
          { id: 201, time: '05:00', place: 'Đồi Chè Cầu Đất Panorama', description: 'Thức sớm đón bình minh biển mây bồng bềnh, chụp ảnh tua-bin gió', type: 'adventure', estimatedCost: 120000, transport: 'Thuê xe máy', lat: 11.9167, lng: 108.5667 },
          { id: 202, time: '08:30', place: 'Cà phê Cầu Đất Farm', description: 'Thưởng thức cà phê Arabica nguyên chất thơm lừng giữa đồi chè', type: 'food', estimatedCost: 65000, transport: 'Đi bộ', lat: 11.9180, lng: 108.5680 },
          { id: 203, time: '11:30', place: 'Cơm Niêu Như Ngọc', description: 'Ăn trưa cơm niêu truyền thống đậm đà phong vị Việt', type: 'food', estimatedCost: 150000, transport: 'Xe máy', lat: 11.9405, lng: 108.4390 },
          { id: 204, time: '14:00', place: 'Khu du lịch Thác Datanla', description: 'Trải nghiệm máng trượt xuyên rừng thông dài nhất Đông Nam Á', type: 'adventure', estimatedCost: 220000, transport: 'Xe máy', lat: 11.9038, lng: 108.4489 },
          { id: 205, time: '18:00', place: 'Tiệm nướng Mơ Màng', description: 'Tiệc nướng BBQ ngắm thung lũng đèn lung linh về đêm', type: 'food', estimatedCost: 300000, transport: 'Xe máy', lat: 11.9520, lng: 108.4600 }
        ]
      },
      {
        day: 3,
        date: '2026-12-03',
        title: 'Chinh phục Langbiang & Thiền viện thanh tịnh',
        activities: [
          { id: 301, time: '08:00', place: 'Đỉnh Radar Núi Langbiang', description: 'Đi xe jeep đặc chủng lên đỉnh đồi ngắm toàn cảnh thung lũng Vàng', type: 'adventure', estimatedCost: 150000, transport: 'Xe Jeep', lat: 12.0469, lng: 108.4397 },
          { id: 302, time: '11:30', place: 'Thung Lũng Trăm Năm', description: 'Thưởng thức gà nướng cơm lam và giao lưu văn hóa bản địa K\'Ho', type: 'food', estimatedCost: 200000, transport: 'Xe máy', lat: 12.0350, lng: 108.4320 },
          { id: 303, time: '14:30', place: 'Thiền Viện Trúc Lâm & Hồ Tuyền Lâm', description: 'Đi cáp treo ngắm rừng thông, dạo thiền viện tĩnh lặng và ngắm hồ nước xanh ngọc', type: 'culture', estimatedCost: 120000, transport: 'Cáp treo', lat: 11.9056, lng: 108.4358 },
          { id: 304, time: '17:30', place: 'Hoàng Hôn Xóm Lèo', description: 'Ngắm hoàng hôn rực rỡ bên sườn đồi, săn ảnh ray sáng hoàng hôn', type: 'sightseeing', estimatedCost: 50000, transport: 'Xe máy', lat: 11.9560, lng: 108.4720 }
        ]
      },
      {
        day: 4,
        date: '2026-12-04',
        title: 'Vườn hoa cẩm tú cầu & Mua quà lưu niệm',
        activities: [
          { id: 401, time: '08:30', place: 'Vườn hoa Cẩm Tú Cầu Trại Mát', description: 'Dạo bước giữa cánh đồng hoa nở rộ bạt ngàn dưới nắng mai', type: 'sightseeing', estimatedCost: 60000, transport: 'Xe máy', lat: 11.9333, lng: 108.5000 },
          { id: 402, time: '11:00', place: 'L\'angfarm Store Chợ Đà Lạt', description: 'Mua sắm đặc sản dâu tây tươi, mứt atiso và hồng treo gió', type: 'shopping', estimatedCost: 450000, transport: 'Taxi', lat: 11.9425, lng: 108.4365 },
          { id: 403, time: '14:00', place: 'Sân bay Liên Khương', description: 'Làm thủ tục lên chuyến bay trở về TP.HCM kết thúc chuyến đi tuyệt vời', type: 'transport', estimatedCost: 100000, transport: 'Taxi', lat: 11.7511, lng: 108.3744 }
        ]
      }
    ],
    expenses: [
      { id: 1, category: 'Phương tiện di chuyển', amount: 1200000, note: 'Vé máy bay khứ hồi Sài Gòn - Đà Lạt', date: '2026-12-01' },
      { id: 2, category: 'Khách sạn / Lưu trú', amount: 1800000, note: 'Khách sạn Colline 3 đêm', date: '2026-12-01' },
      { id: 3, category: 'Ăn uống', amount: 950000, note: 'Lẩu bò, BBQ nướng ngắm cảnh, cơm lam', date: '2026-12-02' },
      { id: 4, category: 'Vé tham quan / Trải nghiệm', amount: 550000, note: 'Máng trượt Datanla, vé Langbiang, cáp treo', date: '2026-12-02' },
      { id: 5, category: 'Mua sắm đặc sản', amount: 450000, note: 'Dâu tây, trà atiso, hồng sấy L\'angfarm', date: '2026-12-04' }
    ]
  },
  {
    id: 2,
    userId: 1,
    title: 'Hội An - Hoài niệm Phố Cổ & Ẩm thực miền Trung 3N2Đ',
    destination: 'Hội An',
    destinationId: 2,
    startingLocation: 'Đà Nẵng',
    coverImage: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    startDate: '2026-12-15',
    endDate: '2026-12-17',
    duration: 3,
    totalBudget: 3800000,
    status: 'upcoming',
    isPublic: true,
    participants: 2,
    travelStyle: 'Văn hóa & Ẩm thực',
    travelPace: 'Thư thả',
    interests: ['Văn hóa', 'Ẩm thực', 'Chụp ảnh', 'Phố cổ'],
    days: [
      {
        day: 1,
        date: '2026-12-15',
        title: 'Chào phố Hội & Lung linh ánh đèn lồng',
        activities: [
          { id: 211, time: '14:00', place: 'Khách sạn La Siesta Hoi An', description: 'Nhận phòng resort phong cách thuộc địa thanh lịch', type: 'accommodation', estimatedCost: 1100000, transport: 'Taxi', lat: 15.8770, lng: 108.3180 },
          { id: 212, time: '16:00', place: 'Chùa Cầu & Nhà cổ Tấn Ký', description: 'Tham quan di tích lịch sử hơn 400 năm tuổi', type: 'culture', estimatedCost: 120000, transport: 'Đi bộ', lat: 15.8772, lng: 108.3262 },
          { id: 213, time: '18:30', place: 'Bờ sông Hoài', description: 'Đi thuyền gỗ và thả đèn hoa đăng cầu bình an', type: 'sightseeing', estimatedCost: 100000, transport: 'Thuyền', lat: 15.8765, lng: 108.3280 },
          { id: 214, time: '20:00', place: 'Cơm gà Bà Buội', description: 'Thưởng thức món cơm gà xé đậm vị phố Hội', type: 'food', estimatedCost: 120000, transport: 'Đi bộ', lat: 15.8795, lng: 108.3315 }
        ]
      },
      {
        day: 2,
        date: '2026-12-16',
        title: 'Làng gốm Thanh Hà & Biển An Bàng',
        activities: [
          { id: 221, time: '08:30', place: 'Làng gốm Thanh Hà', description: 'Thử tay nghề nặn tò he đất nung cùng nghệ nhân', type: 'culture', estimatedCost: 70000, transport: 'Xe đạp', lat: 15.8820, lng: 108.3050 },
          { id: 222, time: '11:30', place: 'Mì Quảng Bà Mua', description: 'Thưởng thức mì Quảng ếch thơm ngon giòn rụm', type: 'food', estimatedCost: 60000, transport: 'Xe đạp', lat: 15.8805, lng: 108.3290 },
          { id: 223, time: '15:00', place: 'Bãi biển An Bàng', description: 'Tắm biển nước trong vắt và chill cocktail bên quán bar The Deck House', type: 'leisure', estimatedCost: 150000, transport: 'Xe đạp', lat: 15.9080, lng: 108.3370 },
          { id: 224, time: '19:30', place: 'Show Ký Ức Hội An', description: 'Thưởng thức đại cảnh thực cảnh hoành tráng tái hiện 400 năm lịch sử', type: 'culture', estimatedCost: 600000, transport: 'Taxi', lat: 15.8740, lng: 108.3410 }
        ]
      },
      {
        day: 3,
        date: '2026-12-17',
        title: 'Chợ Hội An & Mua lụa tơ tằm',
        activities: [
          { id: 231, time: '07:30', place: 'Bánh mì Phượng', description: 'Ăn sáng chiếc bánh mì trứ danh Anthony Bourdain khen ngợi', type: 'food', estimatedCost: 35000, transport: 'Đi bộ', lat: 15.8798, lng: 108.3330 },
          { id: 232, time: '09:00', place: 'Chợ Hội An', description: 'Mua đặc sản tương ớt phố Hội, bánh đậu xanh và quà lưu niệm', type: 'shopping', estimatedCost: 250000, transport: 'Đi bộ', lat: 15.8780, lng: 108.3320 },
          { id: 233, time: '12:00', place: 'Di chuyển về sân bay Đà Nẵng', description: 'Check-out khách sạn và lên xe về Đà Nẵng', type: 'transport', estimatedCost: 250000, transport: 'Taxi', lat: 16.0538, lng: 108.2022 }
        ]
      }
    ],
    expenses: [
      { id: 11, category: 'Lưu trú', amount: 2200000, note: 'Resort La Siesta 2 đêm', date: '2026-12-15' },
      { id: 12, category: 'Ăn uống', amount: 480000, note: 'Cơm gà, Mì Quảng, bánh mì Phượng', date: '2026-12-16' },
      { id: 13, category: 'Vé tham quan & Show', amount: 770000, note: 'Vé phố cổ, thả đèn, Show Ký ức Hội An', date: '2026-12-16' }
    ]
  },
  {
    id: 3,
    userId: 1,
    title: 'Phú Quốc 5N4Đ - Thiên đường biển đảo ngọc',
    destination: 'Phú Quốc',
    destinationId: 3,
    startingLocation: 'Hà Nội',
    coverImage: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
    startDate: '2027-01-10',
    endDate: '2027-01-14',
    duration: 5,
    totalBudget: 8500000,
    status: 'planning',
    isPublic: false,
    participants: 2,
    travelStyle: 'Nghỉ dưỡng & Biển',
    travelPace: 'Thư thả',
    interests: ['Biển', 'Ẩm thực biển', 'Lặn ngắm san hô', 'Nghỉ dưỡng'],
    days: [
      {
        day: 1,
        date: '2027-01-10',
        title: 'Đáp sân bay Phú Quốc & Check-in Sunset Town',
        activities: [
          { id: 301, time: '10:00', place: 'Sân bay Quốc tế Phú Quốc', description: 'Hạ cánh và nhận xe đưa đón về resort', type: 'transport', estimatedCost: 200000, transport: 'Shuttle bus', lat: 10.1698, lng: 103.9926 },
          { id: 302, time: '12:00', place: 'Novotel Phu Quoc Resort', description: 'Check-in và thưởng thức cocktail bên hồ bơi vô cực', type: 'accommodation', estimatedCost: 2500000, transport: 'Taxi', lat: 10.1380, lng: 103.9780 },
          { id: 303, time: '17:00', place: 'Thị trấn Hoàng Hôn Sunset Sanato', description: 'Chụp ảnh cùng biểu tượng voi chân dài và ngắm hoàng hôn đỏ rực', type: 'sightseeing', estimatedCost: 100000, transport: 'Taxi', lat: 10.1550, lng: 103.9720 }
        ]
      }
    ],
    expenses: [
      { id: 21, category: 'Vé máy bay', amount: 2800000, note: 'Khứ hồi Hà Nội - Phú Quốc 2 người', date: '2027-01-10' },
      { id: 22, category: 'Resort đặt cọc', amount: 2500000, note: 'Đặt cọc phòng resort bãi Trường', date: '2027-01-10' }
    ]
  }
];

// GET /api/trips
router.get('/', (req, res) => {
  const { status, search } = req.query;
  let result = [...trips];
  if (status && status !== 'all') {
    result = result.filter(t => t.status === status);
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(t => t.title.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q));
  }
  res.json({ success: true, data: result, total: result.length });
});

// GET /api/trips/:id
router.get('/:id', (req, res) => {
  const trip = trips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
  res.json({ success: true, data: trip });
});

// POST /api/trips
router.post('/', (req, res) => {
  const { title, destination, startDate, endDate, totalBudget, participants, travelStyle, travelPace, interests, notes } = req.body;
  if (!destination) {
    return res.status(400).json({ success: false, error: 'Điểm đến không được để trống' });
  }

  // Calculate days duration
  let duration = 3;
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (diff > 0) duration = diff;
  }

  // Find destination cover image if available
  const coverImage = req.body.coverImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80';

  const newTrip = {
    id: Date.now(),
    userId: 1,
    title: title || `Chuyến đi ${destination} ${duration}N${Math.max(1, duration - 1)}Đ`,
    destination,
    startingLocation: req.body.startingLocation || 'TP. Hồ Chí Minh',
    coverImage,
    startDate: startDate || new Date().toISOString().split('T')[0],
    endDate: endDate || new Date(Date.now() + 3*86400000).toISOString().split('T')[0],
    duration,
    totalBudget: Number(totalBudget) || 5000000,
    status: 'planning',
    isPublic: false,
    participants: Number(participants) || 2,
    travelStyle: travelStyle || 'Khám phá',
    travelPace: travelPace || 'Cân bằng',
    interests: interests || ['Thiên nhiên', 'Ẩm thực'],
    notes: notes || '',
    days: req.body.days || [],
    expenses: req.body.expenses || [],
    createdAt: new Date().toISOString()
  };

  trips.unshift(newTrip);
  res.status(201).json({ success: true, data: newTrip });
});

// PUT /api/trips/:id
router.put('/:id', (req, res) => {
  const idx = trips.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
  
  trips[idx] = { ...trips[idx], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ success: true, data: trips[idx] });
});

// DELETE /api/trips/:id
router.delete('/:id', (req, res) => {
  const idx = trips.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
  
  trips.splice(idx, 1);
  res.json({ success: true, message: 'Đã xóa chuyến đi thành công' });
});

// POST /api/trips/:id/duplicate
router.post('/:id/duplicate', (req, res) => {
  const original = trips.find(t => t.id === parseInt(req.params.id));
  if (!original) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

  // Deep clone days without expenses
  const cloned = JSON.parse(JSON.stringify(original));
  cloned.id = Date.now();
  cloned.title = `${original.title} (Bản sao)`;
  cloned.status = 'planning';
  cloned.isPublic = false;
  cloned.expenses = []; // SRS rule: duplicate never copies actual expenses
  cloned.createdAt = new Date().toISOString();

  trips.unshift(cloned);
  res.json({ success: true, data: cloned });
});

// POST /api/trips/:id/share
router.post('/:id/share', (req, res) => {
  const trip = trips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
  
  const { isPublic } = req.body;
  trip.isPublic = !!isPublic;
  res.json({ success: true, data: trip });
});

// EXPENSES: GET /api/trips/:id/expenses
router.get('/:id/expenses', (req, res) => {
  const trip = trips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
  res.json({ success: true, data: trip.expenses || [] });
});

// EXPENSES: POST /api/trips/:id/expenses
router.post('/:id/expenses', (req, res) => {
  const trip = trips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

  const { category, amount, note, date } = req.body;
  const numAmount = Number(amount);
  if (!numAmount || numAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Số tiền chi tiêu phải lớn hơn 0' });
  }

  const newExpense = {
    id: Date.now(),
    category: category || 'Khác',
    amount: numAmount,
    note: note || '',
    date: date || new Date().toISOString().split('T')[0]
  };

  if (!trip.expenses) trip.expenses = [];
  trip.expenses.push(newExpense);
  res.status(201).json({ success: true, data: newExpense, totalSpent: trip.expenses.reduce((s, e) => s + e.amount, 0) });
});

// EXPENSES: DELETE /api/trips/:id/expenses/:expId
router.delete('/:id/expenses/:expId', (req, res) => {
  const trip = trips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

  const expIdx = (trip.expenses || []).findIndex(e => e.id === parseInt(req.params.expId));
  if (expIdx === -1) return res.status(404).json({ success: false, error: 'Không tìm thấy khoản chi' });

  trip.expenses.splice(expIdx, 1);
  res.json({ success: true, message: 'Đã xóa khoản chi', totalSpent: trip.expenses.reduce((s, e) => s + e.amount, 0) });
});

// AI GENERATE ITINERARY: POST /api/trips/:id/ai-generate or POST /api/trips/ai-generate
router.post('/ai-generate', (req, res) => {
  const { destination, days = 3, startDate, travelStyle, travelPace, interests = [], budget } = req.body;
  
  // Intelligent mock generation based on real Vietnam destination knowledge
  const generatedDays = generateMockDays(destination, Number(days) || 3, startDate, travelStyle, interests);
  
  res.json({
    success: true,
    data: {
      destination,
      days: generatedDays,
      estimatedTotalCost: generatedDays.reduce((sum, d) => sum + d.activities.reduce((s, a) => s + (a.estimatedCost || 0), 0), 0),
      summary: `Lịch trình được AI tối ưu cho chuyến đi ${destination} ${days} ngày với phong cách ${travelStyle || 'cân bằng'}, kết hợp hài hòa các địa điểm đặc sắc nhất.`
    }
  });
});

function generateMockDays(destination, count, startDateStr, style, interests) {
  const baseDate = startDateStr ? new Date(startDateStr) : new Date();
  const destName = destination || 'Đà Lạt';
  const days = [];

  const activityTemplates = [
    [
      { time: '08:00', place: `Khám phá trung tâm ${destName}`, description: `Bắt đầu ngày mới bằng việc dạo quanh các biểu tượng nổi bật nhất tại ${destName}`, type: 'sightseeing', estimatedCost: 80000, transport: 'Đi bộ' },
      { time: '11:30', place: `Ẩm thực đặc sản địa phương`, description: `Thưởng thức các món ngon truyền thống trứ danh tại nhà hàng ẩm thực bản địa`, type: 'food', estimatedCost: 150000, transport: 'Taxi' },
      { time: '14:30', place: `Khu văn hóa & danh lam thắng cảnh`, description: `Tìm hiểu nét văn hóa đặc sắc và chụp những bức hình kỷ niệm ấn tượng`, type: 'culture', estimatedCost: 100000, transport: 'Xe máy/Taxi' },
      { time: '18:30', place: `Ngắm hoàng hôn & Ăn tối ấm cúng`, description: `Chiêm ngưỡng khoảnh khắc hoàng hôn buông xuống và thưởng thức bữa tối thư thái`, type: 'food', estimatedCost: 220000, transport: 'Taxi' }
    ],
    [
      { time: '07:30', place: `Trải nghiệm thiên nhiên & Điểm cao`, description: `Đón bình minh trong lành tại địa danh sinh thái nổi tiếng của khu vực`, type: 'adventure', estimatedCost: 120000, transport: 'Xe máy' },
      { time: '10:30', place: `Cà phê phong cảnh`, description: `Thư giãn với ly nước mát lạnh trong không gian thoáng đãng ngắm trọn tầm nhìn`, type: 'leisure', estimatedCost: 65000, transport: 'Đi bộ' },
      { time: '13:00', place: `Làng nghề thủ công truyền thống`, description: `Tham quan và trải nghiệm tự tay tạo nên các sản phẩm lưu niệm độc đáo`, type: 'culture', estimatedCost: 90000, transport: 'Xe máy' },
      { time: '19:00', place: `Phố đi bộ & Chợ đêm`, description: `Hòa mình vào không khí sôi động, thưởng thức ẩm thực đường phố về đêm`, type: 'shopping', estimatedCost: 180000, transport: 'Đi bộ' }
    ],
    [
      { time: '08:30', place: `Kỳ quan thiên nhiên & Trải nghiệm mới`, description: `Khám phá các thác nước, hang động hoặc bãi biển tuyệt đẹp`, type: 'adventure', estimatedCost: 150000, transport: 'Taxi' },
      { time: '12:00', place: `Bữa trưa ẩm thực ven sông/biển`, description: `Thưởng thức hải sản tươi sống và hương vị đặc trưng vùng miền`, type: 'food', estimatedCost: 250000, transport: 'Taxi' },
      { time: '15:00', place: `Mua sắm đặc sản quà lưu niệm`, description: `Ghé các cửa hàng uy tín chọn mua quà đặc sản mang về cho gia đình, bạn bè`, type: 'shopping', estimatedCost: 350000, transport: 'Taxi' },
      { time: '17:30', place: `Lễ hội âm nhạc / Check-out thư giãn`, description: `Khép lại chuyến đi với những kỷ niệm đáng nhớ và cảm xúc trọn vẹn`, type: 'leisure', estimatedCost: 0, transport: 'Taxi' }
    ]
  ];

  for (let i = 0; i < count; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const templateIdx = i % activityTemplates.length;
    
    days.push({
      day: i + 1,
      date: dateStr,
      title: `Ngày ${i + 1}: ${i === 0 ? 'Khởi hành & Bắt đầu hành trình' : i === count - 1 ? 'Khám phá chặng cuối & Trở về' : 'Trải nghiệm sâu & Khám phá văn hóa'}`,
      activities: JSON.parse(JSON.stringify(activityTemplates[templateIdx]))
    });
  }

  return days;
}

module.exports = router;
