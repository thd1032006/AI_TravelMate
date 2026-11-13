'use strict';
const express = require('express');
const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'demo@travelmate.vn' && password === 'demo123') {
    return res.json({
      success: true,
      user: { id: 1, name: 'Nguyễn Minh', email: 'demo@travelmate.vn', avatar: 'N', token: 'demo-token-xyz' }
    });
  }
  res.status(401).json({ success: false, error: 'Email hoặc mật khẩu không đúng' });
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, email } = req.body;
  res.json({
    success: true,
    user: { id: Date.now(), name, email, avatar: name ? name[0].toUpperCase() : 'U', token: 'demo-token-xyz' }
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.json({ success: true });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.includes('demo-token')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json({ id: 1, name: 'Nguyễn Minh', email: 'demo@travelmate.vn', avatar: 'N' });
});

module.exports = router;
