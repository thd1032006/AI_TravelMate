'use strict';
const express = require('express');
const router = express.Router();

const communityTrips = [
  {
    id: 101,
    userId: 2,
    userName: 'Trần Thị Lan',
    userAvatar: 'L',
    title: 'Hành trình Bắc Trung Nam 15 ngày',
    destinations: ['Hà Nội', 'Hạ Long', 'Huế', 'Hội An', 'TP.HCM'],
    coverImage: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&q=80',
    duration: 15,
    totalBudget: 12000000,
    likes: 234,
    saves: 89,
    views: 1820,
    createdAt: '2024-01-15',
    tags: ['Khám phá', 'Văn hóa', 'Phượt'],
    description: 'Hành trình xuyên Việt khám phá từ Bắc vào Nam qua những địa danh nổi tiếng nhất.'
  },
  {
    id: 102,
    userId: 3,
    userName: 'Phạm Văn Hùng',
    userAvatar: 'H',
    title: 'Sa Pa Trek 5 ngày - Chinh phục Fansipan',
    destinations: ['Sa Pa', 'Fansipan'],
    coverImage: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
    duration: 5,
    totalBudget: 4500000,
    likes: 189,
    saves: 67,
    views: 1245,
    createdAt: '2024-01-20',
    tags: ['Trekking', 'Mạo hiểm', 'Thiên nhiên'],
    description: 'Trải nghiệm trekking Sa Pa và chinh phục đỉnh Fansipan - nóc nhà Đông Dương.'
  },
  {
    id: 103,
    userId: 4,
    userName: 'Nguyễn Thị Mai',
    userAvatar: 'M',
    title: 'Phú Quốc Luxury 7 ngày',
    destinations: ['Phú Quốc'],
    coverImage: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
    duration: 7,
    totalBudget: 15000000,
    likes: 312,
    saves: 134,
    views: 2890,
    createdAt: '2024-02-01',
    tags: ['Sang trọng', 'Biển', 'Nghỉ dưỡng'],
    description: 'Trải nghiệm đảo ngọc Phú Quốc theo phong cách luxury với resort 5 sao và spa.'
  },
  {
    id: 104,
    userId: 5,
    userName: 'Lê Minh Tuấn',
    userAvatar: 'T',
    title: 'Hà Nội - Hạ Long 3 ngày cuối tuần',
    destinations: ['Hà Nội', 'Hạ Long'],
    coverImage: 'https://images.unsplash.com/photo-1573490529643-e3d0d2f1a1db?w=800&q=80',
    duration: 3,
    totalBudget: 3800000,
    likes: 156,
    saves: 78,
    views: 1120,
    createdAt: '2024-02-10',
    tags: ['Cuối tuần', 'Biển đảo', 'Thư giãn'],
    description: 'Combo Hà Nội - Hạ Long lý tưởng cho chuyến đi ngắn ngày cuối tuần.'
  }
];

// GET /api/community
router.get('/', (req, res) => {
  let result = [...communityTrips];
  const { sort, search } = req.query;
  if (search) result = result.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.destinations.some(d => d.toLowerCase().includes(search.toLowerCase())));
  if (sort === 'likes') result.sort((a, b) => b.likes - a.likes);
  if (sort === 'views') result.sort((a, b) => b.views - a.views);
  if (sort === 'newest') result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, data: result, total: result.length });
});

// GET /api/community/:id
router.get('/:id', (req, res) => {
  const trip = communityTrips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ error: 'Community trip not found' });
  res.json({ success: true, data: trip });
});

// POST /api/community/:id/like
router.post('/:id/like', (req, res) => {
  const trip = communityTrips.find(t => t.id === parseInt(req.params.id));
  if (!trip) return res.status(404).json({ error: 'Not found' });
  trip.likes++;
  res.json({ success: true, likes: trip.likes });
});

module.exports = router;
