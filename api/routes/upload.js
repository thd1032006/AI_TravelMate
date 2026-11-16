'use strict';

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('./auth.db');

// Ensure public/uploads folder exists
const UPLOADS_DIR = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// POST /api/upload
router.post('/', authMiddleware, (req, res) => {
  try {
    const { image, filename } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, error: 'Không nhận được dữ liệu ảnh' });
    }

    // Match base64 data URL: data:image/jpeg;base64,.....
    const match = image.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ success: false, error: 'Định dạng dữ liệu ảnh Base64 không hợp lệ' });
    }

    let ext = match[1].toLowerCase();
    if (ext.includes('jpeg')) ext = 'jpg';
    else if (ext.includes('png')) ext = 'png';
    else if (ext.includes('webp')) ext = 'webp';
    else if (ext.includes('gif')) ext = 'gif';
    else ext = 'jpg';

    const buffer = Buffer.from(match[2], 'base64');
    
    // Max 10MB limit
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'Kích thước ảnh vượt quá 10MB' });
    }

    const uniqueName = `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, uniqueName);

    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/uploads/${uniqueName}`;
    return res.json({
      success: true,
      url: publicUrl,
      filename: uniqueName,
      size: buffer.length
    });
  } catch (err) {
    console.error('File upload error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi lưu file ảnh' });
  }
});

module.exports = router;
