# Hướng Dẫn Sao Lưu & Phục Hồi Cơ Sở Dữ Liệu (Backup & Disaster Recovery Guide)

Tài liệu này cung cấp quy trình vận hành chuẩn để sao lưu an toàn và phục hồi cơ sở dữ liệu SQLite của Travel Trip trong môi trường thực tế.

---

## 1. Cơ Chế Lưu Trữ SQLite & WAL Mode

Hệ thống Travel Trip sử dụng SQLite 3 với chế độ **Write-Ahead Logging (WAL)**:
- Dữ liệu cập nhật mới được ghi vào tệp nhật ký `-wal` trước khi được gộp vào tệp chính `.db`.
- Vì vậy, việc sao chép tệp đơn thuần khi cơ sở dữ liệu đang có kết nối ghi có thể dẫn đến việc thiếu dữ liệu chưa checkpoint hoặc tệp bị hỏng (corrupt).
- Do đó, script sao lưu của Travel Trip (`scripts/backup-db.js`) sử dụng cơ chế checkpoint `PRAGMA wal_checkpoint(TRUNCATE)` hoặc API backup chuyên dụng của `better-sqlite3`, đảm bảo tính toàn vẹn 100% của bản sao lưu.

---

## 2. Quy Trình Sao Lưu Dữ Liệu (Backup Procedure)

### Lệnh sao lưu nhanh:
```bash
npm run db:backup
```
Hoặc:
```bash
node scripts/backup-db.js
```

### Quá trình script thực hiện:
1. Mở kết nối an toàn tới `database/travelmate.db`.
2. Chạy lệnh checkpoint để gộp toàn bộ dữ liệu từ tệp WAL vào tệp DB chính.
3. Tạo bản sao lưu với tên định dạng chứa dấu thời gian ISO:
   `storage/backups/travelmate_backup_YYYY-MM-DDTHH-mm-ss-sssZ.db`.
4. Chạy kiểm tra tính toàn vẹn qua lệnh `PRAGMA integrity_check`.
5. Đóng kết nối an toàn và xuất thông báo hoàn thành kèm kích thước tệp.

---

## 3. Quy Trình Phục Hồi Dữ Liệu (Restore Procedure)

Khi cần khôi phục dữ liệu từ một bản sao lưu (ví dụ do lỗi thao tác dữ liệu hoặc sự cố máy chủ), thực hiện nghiêm ngặt theo các bước sau:

### Bước 1: Dừng máy chủ ứng dụng
Ngừng tiến trình máy chủ đang chạy để đảm bảo không có kết nối nào đang đọc hoặc ghi vào database:
```bash
# Nhấn Ctrl + C trên terminal đang chạy server, hoặc kill process Node.js
```

### Bước 2: Lưu trữ tệp cơ sở dữ liệu hiện tại (Phòng ngừa rủi ro)
Trước khi ghi đè, hãy sao chép tệp hiện tại ra một vị trí an toàn:
```bash
# Trên Windows PowerShell:
Copy-Item database/travelmate.db database/travelmate_broken_backup.db
```

### Bước 3: Sao chép bản sao lưu vào vị trí cơ sở dữ liệu chính
Chọn bản sao lưu mong muốn trong thư mục `storage/backups/` và sao chép đè vào `database/travelmate.db`:
```bash
# Ví dụ khôi phục từ bản sao lưu cụ thể:
Copy-Item storage/backups/travelmate_backup_2026-11-15T08-53-46-055Z.db database/travelmate.db -Force
```

### Bước 4: Xóa các tệp WAL và SHM cũ (Bắt buộc)
Các tệp `-wal` và `-shm` cũ không còn phù hợp với dữ liệu bản sao lưu vừa khôi phục. Cần xóa chúng đi để SQLite tự động tái tạo đồng bộ khi khởi động:
```bash
Remove-Item -Path database/travelmate.db-wal -ErrorAction SilentlyContinue
Remove-Item -Path database/travelmate.db-shm -ErrorAction SilentlyContinue
```

### Bước 5: Chạy lệnh cập nhật Schema (Migration)
Đảm bảo bản sao lưu có đầy đủ các bảng dữ liệu an ninh mới nhất (`sessions`, `audit_logs`):
```bash
npm run db:migrate
```

### Bước 6: Khởi động lại máy chủ và kiểm tra
Khởi động máy chủ và kiểm tra endpoint `/health`:
```bash
npm start
```
Mở trình duyệt hoặc dùng curl kiểm tra:
```bash
curl http://localhost:3000/api/health
```
Phản hồi mong đợi:
```json
{
  "status": "ok",
  "app": "Travel Trip",
  "database": "SQLite connected",
  "mode": "development"
}
```

### Bước 7: Chạy kiểm thử tự động xác nhận
Chạy bộ kiểm thử để đảm bảo mọi tính năng hoạt động hoàn hảo sau khôi phục:
```bash
npm test
```

---

## 4. Lịch Sao Lưu Khuyến Nghị Trong Sản Xuất

| Tần suất | Mục tiêu | Phương pháp khuyến nghị |
| :--- | :--- | :--- |
| **Mỗi ngày (Daily)** | Sao lưu tự động vào lúc 02:00 sáng | Thiết lập cronjob hoặc Windows Task Scheduler chạy `npm run db:backup`. |
| **Trước mỗi đợt Release / Migration** | Đảm bảo điểm phục hồi an toàn | Chạy thủ công `npm run db:backup` trước khi áp dụng thay đổi mã nguồn hoặc schema. |
| **Lưu trữ ngoại vi (Offsite Backup)** | Phòng chống thảm họa phần cứng | Đồng bộ định kỳ thư mục `storage/backups/` lên Cloud Storage (S3, Google Drive, hoặc NAS) có mã hóa. |

