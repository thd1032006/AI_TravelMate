'use strict';

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const { authMiddleware } = require('./auth.db');
const { requireAdmin } = require('../../backend/middleware/auth.middleware');
const { getDb } = require('../../database/db');

const UPLOADS_DIR = path.join(__dirname, '../../public/uploads');

const VALID_IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif)$/i;

const ALLOWED_MIME = new Map([
  ['jpeg', 'jpg'],
  ['jpg', 'jpg'],
  ['png', 'png'],
  ['webp', 'webp'],
  ['gif', 'gif']
]);

const MIME_TYPE_BY_EXT = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif'
};

function matchesMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (ext === 'jpg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (ext === 'png') return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  if (ext === 'gif') return buffer.slice(0, 4).toString('ascii') === 'GIF8';
  if (ext === 'webp') return buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP';
  return false;
}

// POST /api/upload (Authenticated users only)
router.post('/', authMiddleware, async (req, res) => {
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
    const mimeType = MIME_TYPE_BY_EXT[ext] || 'application/octet-stream';
    const db = getDb();
    await db.run(`
      INSERT INTO uploaded_images (filename, mime_type, size_bytes, data, user_id)
      VALUES (?, ?, ?, ?, ?)
    `, uniqueName, mimeType, buffer.length, buffer, req.user?.id ?? null);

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

// GET /api/upload/library (Admin only — lists uploaded images stored in SQLite)
router.get('/library', requireAdmin, async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(`
      SELECT filename, size_bytes AS size, created_at AS updatedAt
      FROM uploaded_images
      ORDER BY id DESC
      LIMIT 120
    `);

    const files = [];
    const seen = new Set();
    for (const row of rows) {
      seen.add(row.filename);
      files.push({
        filename: row.filename,
        url: `/uploads/${encodeURIComponent(row.filename)}`,
        size: row.size,
        updatedAt: row.updatedAt
      });
    }

    if (fs.existsSync(UPLOADS_DIR)) {
      const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
      for (const ent of entries) {
        if (!ent.isFile() || !VALID_IMAGE_EXT_RE.test(ent.name) || seen.has(ent.name)) continue;
        const fullPath = path.join(UPLOADS_DIR, ent.name);
        try {
          const stat = fs.statSync(fullPath);
          files.push({
            filename: ent.name,
            url: `/uploads/${encodeURIComponent(ent.name)}`,
            size: stat.size,
            updatedAt: stat.mtime.toISOString()
          });
        } catch {}
      }
    }

    return res.json({
      success: true,
      data: files.slice(0, 120)
    });
  } catch (err) {
    console.error('List uploaded library error:', err);
    return res.status(500).json({ success: false, error: 'Không thể tải thư viện ảnh.' });
  }
});

async function serveUploadedImage(req, res, next) {
  try {
    const filename = String(req.params.filename || '').trim();
    if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..') || !VALID_IMAGE_EXT_RE.test(filename)) {
      return next();
    }
    const db = getDb();
    const row = await db.get('SELECT mime_type, data FROM uploaded_images WHERE filename = ?', filename);
    if (!row || !row.data) {
      return next();
    }
    res.setHeader('Content-Type', row.mime_type);
    res.setHeader('Content-Length', row.data.length);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(row.data);
  } catch (err) {
    console.error('Serve uploaded image error:', err);
    return next();
  }
}

router.serveUploadedImage = serveUploadedImage;
module.exports = router;
