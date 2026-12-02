'use strict';

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const { authMiddleware } = require('./auth.db');
const { requireAdmin } = require('../../backend/middleware/auth.middleware');

const UPLOADS_DIR = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const VALID_IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif)$/i;

const ALLOWED_MIME = new Map([
  ['jpeg', 'jpg'],
  ['jpg', 'jpg'],
  ['png', 'png'],
  ['webp', 'webp'],
  ['gif', 'gif']
]);

function matchesMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (ext === 'jpg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (ext === 'png') return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  if (ext === 'gif') return buffer.slice(0, 4).toString('ascii') === 'GIF8';
  if (ext === 'webp') return buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP';
  return false;
}

// POST /api/upload (Authenticated users only)
router.post('/', authMiddleware, (req, res) => {
  try {
    const { image } = req.body || {};
    if (typeof image !== 'string' || !image) {
      return res.status(400).json({ success: false, error: 'Không nhận được dữ liệu ảnh.' });
    }

    const match = image.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) {
      return res.status(400).json({ success: false, error: 'Chỉ hỗ trợ ảnh định dạng JPEG, PNG, WebP hoặc GIF.' });
    }

    const mimeSubtype = match[1].toLowerCase();
    const ext = ALLOWED_MIME.get(mimeSubtype);
    if (!ext) {
      return res.status(400).json({ success: false, error: 'Định dạng ảnh không được hỗ trợ. Vui lòng chọn JPEG, PNG, WebP hoặc GIF.' });
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length < 12) {
      return res.status(400).json({ success: false, error: 'File ảnh không hợp lệ hoặc bị hỏng.' });
    }
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'Kích thước ảnh vượt quá giới hạn 5 MB.' });
    }
    if (!matchesMagicBytes(buffer, ext)) {
      return res.status(400).json({ success: false, error: 'Nội dung tệp không khớp với định dạng ảnh cho phép.' });
    }

    const uniqueName = `img_${Date.now()}_${randomUUID().slice(0, 8)}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, uniqueName);
    fs.writeFileSync(targetPath, buffer);

    return res.json({
      success: true,
      url: `/uploads/${uniqueName}`,
      filename: uniqueName,
      size: buffer.length
    });
  } catch (err) {
    console.error('File upload error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi máy chủ khi lưu ảnh. Bạn có thể thử tải lại.' });
  }
});

// GET /api/upload/library (Admin only — lists uploaded images in public/uploads)
router.get('/library', requireAdmin, (req, res) => {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      return res.json({ success: true, data: [] });
    }
    const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
    const files = [];
    for (const ent of entries) {
      if (!ent.isFile() || !VALID_IMAGE_EXT_RE.test(ent.name)) continue;
      const fullPath = path.join(UPLOADS_DIR, ent.name);
      try {
        const stat = fs.statSync(fullPath);
        files.push({
          filename: ent.name,
          url: `/uploads/${encodeURIComponent(ent.name)}`,
          size: stat.size,
          updatedAt: stat.mtime.toISOString(),
          mtimeMs: stat.mtimeMs
        });
      } catch {}
    }
    files.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return res.json({
      success: true,
      data: files.slice(0, 120).map(({ mtimeMs, ...rest }) => rest)
    });
  } catch (err) {
    console.error('List uploaded library error:', err);
    return res.status(500).json({ success: false, error: 'Không thể tải thư viện ảnh.' });
  }
});

module.exports = router;
