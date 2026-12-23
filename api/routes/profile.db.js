'use strict';

const router = require('express').Router();
const { randomUUID } = require('node:crypto');
const { getDb } = require('../../database/db');
const { requireAuth, optionalAuth } = require('../../backend/middleware/auth.middleware');
const asyncHandler = require('./async-handler');

const fields = {
  name: 100, display_name: 60, phone: 24, birth_date: 10, gender: 24,
  city: 100, address: 240, bio: 600, travel_style: 120, pace: 60,
  budget_range: 80, favorite_destinations: 240
};
const sizes = { avatar: [512,512], cover: [1920,640] };
const maxBytes = 5 * 1024 * 1024;
const maxPixels = 32_000_000;
const reject = (res, error, status=400) => res.status(status).json({ success:false, error });

function parseInterests(value) {
  try {
    const list = JSON.parse(value);
    if (Array.isArray(list)) return list.filter(item => typeof item === 'string');
  } catch {}
  return [];
}

// Keep sensitive details out of /me and the session data stored by the browser.
async function ownerProfile(userId) {
  const user = await getDb().get(`
    SELECT id, name, display_name, email, avatar, cover_image, cover_position,
           phone, birth_date, gender, city, address, bio, interests, travel_style,
           favorite_destinations, profile_public, role, created_at,
           (SELECT count(*) FROM (${require('../../backend/services/review-feed').reviewRows}) WHERE user_id=users.id AND status='published') AS review_count,
           (SELECT count(*) FROM published_community WHERE user_id=users.id) AS post_count,
           (SELECT count(*) FROM trips WHERE user_id=users.id) AS trip_count,
           (SELECT count(*) FROM user_favorites f JOIN destinations d ON d.id=f.destination_id
              WHERE f.user_id=users.id AND d.is_active=1) AS favorite_count
    FROM users WHERE id=? AND is_active=1 AND deleted_at IS NULL`, userId);
  if (!user) return null;
  user.interests = parseInterests(user.interests);
  user.profile_public = Boolean(user.profile_public);
  return user;
}

router.use(['/profile','/profiles','/photos'], (_req,res,next) => {
  res.set('Cache-Control','private, no-store');
  next();
});

// The signed-in account can change in a second tab while a form is open.
function checkOwner(req,res,next) {
  const expected = req.get('X-Profile-Owner');
  if (expected && expected !== String(req.user.id))
    return reject(res,'Tài khoản đã thay đổi. Vui lòng tải lại hồ sơ.',409);
  next();
}

router.get('/profile', requireAuth, asyncHandler(async (req,res) => {
  res.json({ success:true, data:await ownerProfile(req.user.id) });
}));

router.get('/profiles/:id', asyncHandler(async (req,res) => {
  // Explicit allowlist. A missing profile and a private one have the same response.
  const profile = await getDb().get(`
    SELECT id, COALESCE(display_name,name) AS name, avatar, cover_image, cover_position, bio,
           travel_style, interests
    FROM users WHERE id=? AND profile_public=1 AND is_active=1 AND deleted_at IS NULL`, req.params.id);
  if (!profile) return reject(res,'Hồ sơ này không công khai hoặc không còn tồn tại.',404);
  profile.interests = parseInterests(profile.interests);
  res.json({ success:true, data:profile });
}));

router.put('/profile', requireAuth, checkOwner, asyncHandler(async (req,res) => {
  const body = req.body || {};
  const patch = {};
  for (const [key, limit] of Object.entries(fields)) {
    if (!Object.hasOwn(body,key)) continue;
    const value = body[key] ?? '';
    if (typeof value !== 'string' || value.trim().length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))
      return reject(res,'Kiểm tra lại định dạng và độ dài thông tin đã nhập.');
    patch[key] = value.trim() || null;
  }
  if (patch.name === null) return reject(res,'Hãy nhập họ và tên.');
  if (patch.phone && !/^\+?\d{7,15}$/.test(patch.phone.replace(/[\s().-]/g,'')))
    return reject(res,'Số điện thoại cần có từ 7 đến 15 chữ số.');
  if (patch.birth_date) {
    const date = new Date(patch.birth_date);
    if (!/^\d{4}-\d\d-\d\d$/.test(patch.birth_date) || !Number.isFinite(+date) ||
        date.toISOString().slice(0,10) !== patch.birth_date || date > new Date() || patch.birth_date < '1900-01-01')
      return reject(res,'Ngày sinh không hợp lệ.');
  }
  if (Object.hasOwn(body,'interests')) {
    if (!Array.isArray(body.interests) || body.interests.length > 20 ||
        body.interests.some(item => typeof item !== 'string' || item.length > 60))
      return reject(res,'Chọn tối đa 20 sở thích, mỗi mục tối đa 60 ký tự.');
    patch.interests = JSON.stringify([...new Set(body.interests.map(item => item.trim()).filter(Boolean))]);
  }
  if (Object.hasOwn(body,'profile_public')) {
    if (typeof body.profile_public !== 'boolean') return reject(res,'Chọn quyền riêng tư cho hồ sơ.');
    patch.profile_public = Number(body.profile_public);
  }
  if (Object.hasOwn(body,'cover_position')) {
    if (!Number.isInteger(body.cover_position) || body.cover_position < 0 || body.cover_position > 100)
      return reject(res,'Vị trí ảnh bìa không hợp lệ.');
    patch.cover_position = body.cover_position;
  }
  // Only names from the allowlist above can be interpolated into SQL.
  const assignments = Object.keys(patch).map(key => key + '=?');
  if (!assignments.length) return reject(res,'Không có thông tin để cập nhật.');
  await getDb().run(`UPDATE users SET ${assignments.join(',')}, updated_at=datetime('now','localtime')
    WHERE id=? AND is_active=1`, ...Object.values(patch), req.user.id);
  res.json({ success:true, message:'Đã lưu thay đổi.', data:await ownerProfile(req.user.id) });
}));

async function optimizePhoto(kind, image, crop) {
  const match = typeof image === 'string' && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!match) throw Error();
  const source = Buffer.from(match[2],'base64');
  if (source.length > maxBytes) throw Error();
  const sharp = require('sharp');
  const pipeline = sharp(source,{ limitInputPixels:maxPixels, failOn:'warning' });
  const meta = await pipeline.metadata();
  if (meta.format !== match[1] || (meta.pages || 1) > 1) throw Error();
  const { width, height } = meta.autoOrient || meta;
  if (width > 10000 || height > 10000) throw Error();
  const [w,h] = sizes[kind];
  // Percentages refer to the EXIF-oriented image seen in the preview.
  pipeline.autoOrient();
  if (crop != null) {
    const { x,y,zoom } = crop;
    if (![x,y,zoom].every(Number.isFinite) || x<0 || x>100 || y<0 || y>100 || zoom<1 || zoom>5) throw Error();
    const cropW = Math.max(1,Math.floor(Math.min(width,height*w/h)/zoom));
    const cropH = Math.max(1,Math.floor(Math.min(height,width*h/w)/zoom));
    pipeline.extract({
      left:Math.round((width-cropW)*x/100), top:Math.round((height-cropH)*y/100),
      width:cropW, height:cropH
    });
  }
  return pipeline.resize(w,h,{ fit:'cover' }).webp({ quality:84 }).toBuffer();
}

async function changePhoto(userId,kind,buffer,position) {
  const db = getDb();
  const filename = buffer && randomUUID()+'.webp';
  const url = filename ? '/api/auth/photos/'+filename : null;
  // Each photo belongs to one account and one slot. A failed write rolls both back.
  await db.transaction(async () => {
    if (filename) {
      await db.run(`INSERT INTO profile_images (user_id,kind,filename,data) VALUES(?,?,?,?)
        ON CONFLICT(user_id,kind) DO UPDATE SET filename=excluded.filename, data=excluded.data`,
      userId,kind,filename,buffer);
    } else {
      await db.run('DELETE FROM profile_images WHERE user_id=? AND kind=?',userId,kind);
    }
    if (kind === 'avatar')
      await db.run("UPDATE users SET avatar=?, updated_at=datetime('now','localtime') WHERE id=?",url,userId);
    else
      await db.run("UPDATE users SET cover_image=?, cover_position=?, updated_at=datetime('now','localtime') WHERE id=?",url,position,userId);
  })();
  return ownerProfile(userId);
}

router.put('/profile/:kind(avatar|cover)', requireAuth, checkOwner, asyncHandler(async (req,res) => {
  const { image,crop,position=50 } = req.body || {};
  if (typeof image === 'string' && image.length > 4*Math.ceil(maxBytes/3)+30)
    return reject(res,'Ảnh vượt quá 5 MB.',413);
  if (!Number.isInteger(position) || position<0 || position>100)
    return reject(res,'Vị trí ảnh bìa không hợp lệ.');
  let buffer;
  try { buffer = await optimizePhoto(req.params.kind,image,crop); }
  catch { return reject(res,'Hãy chọn ảnh JPEG, PNG hoặc WebP tĩnh, tối đa 5 MB và 32 megapixel.'); }
  const data = await changePhoto(req.user.id,req.params.kind,buffer,position);
  res.json({ success:true, data });
}));

router.delete('/profile/:kind(avatar|cover)', requireAuth, checkOwner, asyncHandler(async (req,res) => {
  const data = await changePhoto(req.user.id,req.params.kind,null,50);
  res.json({ success:true, data });
}));

router.get('/photos/:filename', optionalAuth, asyncHandler(async (req,res) => {
  // Avatars identify the author on public posts. Covers follow profile visibility.
  const row = await getDb().get(`
    SELECT p.data FROM profile_images p JOIN users u ON p.user_id=u.id
    WHERE p.filename=? AND u.is_active=1 AND u.deleted_at IS NULL
      AND (p.kind='avatar' OR u.profile_public=1 OR p.user_id=?)`, req.params.filename, req.user?.id ?? null);
  if (!row) return res.sendStatus(404);
  res.set('X-Content-Type-Options','nosniff').type('image/webp').send(row.data);
}));

router.use((error,_req,res,next) => {
  if (res.headersSent) return next(error);
  console.error('[profile] request failed',error.code || error.name);
  reject(res,'Không thể xử lý hồ sơ lúc này. Hãy thử lại sau.',500);
});

module.exports = router;
