# Hướng dẫn vận hành Tác vụ nền Làm giàu dữ liệu (Travel Trip Enrichment Worker)

Tác vụ nền (`scripts/enrich-worker.js`) chạy **độc lập hoàn toàn** với tiến trình web `server.js` (không kích hoạt theo lượt truy cập trang, không nhân bản trong mỗi HTTP worker).

## 1. Kiến trúc luồng xử lý
1. **Phát hiện (`discover`)**: Quét danh sách điểm đến / điểm sinh thái / điểm mới nổi theo tỉnh hiện hành & mã đơn vị cũ (63 tỉnh trước sắp xếp) từ adapter nguồn được phép (mặc định: Wikipedia Tiếng Việt & Wikimedia Commons REST API với giấy phép mở `CC-BY-SA-4.0`, có thể mở rộng thêm cổng du lịch chính thức / feed JSON).
2. **Thu thập (`collect`)**: Tải metadata, tọa độ, ảnh và đường dẫn bằng chứng với retry + backoff mũ, độ trễ giữa các request (`ENRICH_REQUEST_DELAY_MS`) và giới hạn ngân sách request (`ENRICH_MAX_REQUESTS`). Ảnh được kiểm tra HTTPS, chuyển hướng, MIME hợp lệ, giới hạn ≤ 10 MB, tác giả & giấy phép.
3. **Đối chiếu (`reconcile`)**: Hợp nhất thực thể theo ID ngoài (`wikidata`, `wikipedia_vi`, `google_place_id`), tên/alias, mã khu vực cũ và địa chỉ; giữ nguyên cơ sở cùng tên khác địa chỉ; **tuyệt đối không ghi đè các trường đã bị admin khóa (`locked_fields_json`)**.
4. **Đề xuất (`propose`)**:
   - **Tự động công bố (`auto_published`)**: Bản ghi có bằng chứng rõ ràng, ảnh đạt chuẩn bản quyền (hoặc giữ ảnh cũ hợp lệ), không mâu thuẫn địa chỉ/SĐT/trường khóa, không báo đóng cửa.
   - **Đưa vào hàng chờ admin (`enrichment_queue`)**: Mục mơ hồ trùng tên, mâu thuẫn số điện thoại hoặc địa chỉ, nghi tạm đóng/đóng cửa, ảnh thiếu giấy phép hoặc chạm trường admin đã khóa.
5. **Công bố (`publish`)**: Upsert vào `candidate_places` và `place_images` (chống trùng ảnh theo `sha256_hash` giữa các điểm, chống tạo bản ghi trùng khi chạy lại cùng một lô). Khi nguồn lỗi, **không xóa dữ liệu đã duyệt**.
6. **Đồng bộ (`sync`)**: Ghi nhật ký lần chạy vào `enrichment_jobs`, nhả khóa chống chạy trùng (`enrichment_locks`), giúp Khám phá, tìm kiếm, AI lập lịch và chat thấy ngay thay đổi.

---

## 2. Lệnh chạy thủ công (CLI)

| Mục đích | Lệnh |
|---|---|
| Chạy thử không ghi DB (`dry-run`) cho Hải Phòng | `node scripts/enrich-worker.js --dry-run --province "Hải Phòng"` |
| Chạy một lần thực sự cho 1 tỉnh (theo tên / mã / ID) | `node scripts/enrich-worker.js --once --province "Hải Phòng"` hoặc `--province 31` hoặc `--province 12` |
| Chạy một lần toàn bộ danh mục cấu hình (giới hạn 25 request) | `node scripts/enrich-worker.js --once --max-requests 25` |
| Chạy trên bản sao DB riêng để kiểm thử | `node scripts/enrich-worker.js --once --province 12 --db path/to/copy.db` |
| Chạy bằng npm script | `npm run worker:enrich:dry` hoặc `npm run worker:enrich -- --province "Hải Phòng"` |
| Chạy dạng vòng lặp nền độc lập | `ENRICH_ENABLED=true ENRICH_INTERVAL_MINUTES=360 node scripts/enrich-worker.js --schedule` |

---

## 3. Cấu hình lịch chạy thực tế theo môi trường

### A. Windows Task Scheduler (máy Windows hiện tại)
Tạo tác vụ chạy định kỳ lúc 02:30 sáng hằng ngày (chạy PowerShell với quyền người dùng triển khai):
```powershell
$action = New-ScheduledTaskAction -Execute "node.exe" `
  -Argument "scripts\enrich-worker.js --once --max-requests 40" `
  -WorkingDirectory "C:\Users\Admin\Documents\TKDL-AI"
$trigger = New-ScheduledTaskTrigger -Daily -At 2:30AM
$settings = New-ScheduledTaskSettingsSet -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName "TravelTrip-EnrichWorker" -Action $action -Trigger $trigger -Settings $settings -Description "Lam giau du lieu du lich Travel Trip dinh ky"
```
- **Tắt tạm thời:** `Disable-ScheduledTask -TaskName "TravelTrip-EnrichWorker"`
- **Bật lại:** `Enable-ScheduledTask -TaskName "TravelTrip-EnrichWorker"`
- **Chạy ngay:** `Start-ScheduledTask -TaskName "TravelTrip-EnrichWorker"`

### B. Linux / Ubuntu (`cron`)
Thêm vào `crontab -e`:
```cron
30 2 * * * cd /srv/travel-trip && /usr/bin/node scripts/enrich-worker.js --once --max-requests 40 >> /var/log/travel-trip-enrich.log 2>&1
```
- **Tắt tạm thời:** Thêm dấu `#` đầu dòng trong `crontab -e` hoặc đặt `ENRICH_ENABLED=false` trong `.env.local`.

### C. PM2 (`ecosystem.worker.config.js` gợi ý)
```js
module.exports = {
  apps: [{
    name: 'travel-trip-enrich-worker',
    script: 'scripts/enrich-worker.js',
    args: '--once --max-requests 40',
    cron_restart: '30 2 * * *',
    autorestart: false,
    env: { ENRICH_ENABLED: 'true', ENRICH_MAX_REQUESTS: '40' }
  }]
};
```

---

## 4. Cách xem lần chạy cuối & xử lý hàng chờ Admin

1. **Qua giao diện Admin:** Mở `/admin-dashboard.html` → tab **🔄 Làm giàu dữ liệu & Độ phủ** để xem:
   - Thời điểm, trạng thái và số lượng của lần chạy gần nhất (`enrichment_jobs`).
   - Bảng độ phủ theo 34 tỉnh/thành và từng khu vực trước sáp nhập (số điểm, tọa độ xác minh, ảnh có giấy phép, nguồn quá hạn > 90 ngày, trường còn thiếu).
   - Hàng chờ duyệt (`enrichment_queue`): xem nguồn, diff trước–sau, nhấn **Duyệt**, **Từ chối** hoặc **Hoàn tác**.
2. **Qua API Admin (cần phiên đăng nhập Admin):**
   - `GET /api/v1/admin/enrichment/coverage`
   - `GET /api/v1/admin/enrichment/jobs`
   - `GET /api/v1/admin/enrichment/queue?status=pending`
   - `POST /api/v1/admin/enrichment/queue/:id/approve`
   - `POST /api/v1/admin/enrichment/queue/:id/reject`
   - `POST /api/v1/admin/enrichment/queue/:id/revert`
   - `PATCH /api/v1/admin/places/:placeId/locks` (body `{ "lockedFields": ["phone", "address"] }`)

