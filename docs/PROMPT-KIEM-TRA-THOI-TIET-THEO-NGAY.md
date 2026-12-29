# Prompt kiểm tra và sửa dự báo theo ngày trên Travel Trip

Mở `/weather.html?q=Hà%20Nội&days=7` ở local và trên Render. Ghi nhận commit đang chạy ở mỗi nơi. Chọn lần lượt hôm nay, ngày thứ ba, ngày thứ năm, rồi quay lại hôm nay. Kiểm tra xem phần tóm tắt và tám thẻ thời tiết có còn giữ số của ngày đầu tiên khi dải dự báo theo giờ đã đổi hay không.

## Cách đối chiếu

- Kiểm tra dữ liệu từ `/api/v1/travel-data/weather` và đường lấy trực tiếp từ Open-Meteo trong trình duyệt khi máy chủ trả về `unavailable`. Đọc `public/js/travel-weather.js`, `public/js/weather-widget.js` và `public/js/pages/travel-data.js`.
- Đối chiếu từng giá trị với dữ liệu gốc theo ngày tại điểm đến. Hai ngày có thể trùng số. Dùng một bộ dữ liệu thử có các chỉ số khác nhau để phát hiện lỗi hiển thị.
- Hôm nay dùng số hiện tại nếu có. Với ngày dự báo, tính trung bình cảm giác như, độ ẩm, tốc độ gió, tầm nhìn và áp suất từ các giờ có dữ liệu của chính ngày đó. Hiển thị UV tối đa, tổng lượng mưa, giờ bình minh và hoàng hôn theo ngày. Ghi rõ cách tính trên thẻ, kể cả khi chỉ có tốc độ gió tối đa.
- Giữ số 0 hợp lệ. Khi thiếu dữ liệu, hiển thị dấu gạch ngang và thông báo. Không lấy số của ngày khác để điền. Kiểm tra lúc giao năm và trình duyệt khác múi giờ Việt Nam.
- Đồng bộ ngày, biểu tượng, nhiệt độ, các thẻ chỉ số, dự báo theo giờ và gợi ý. Rê chuột để xem trước, rời danh sách để trở về ngày đã chọn. Kiểm tra bấm chuột, chạm màn hình, phím mũi tên và khoảng dự báo bắt đầu trong tương lai. Không gửi thêm yêu cầu khi đổi ngày trong danh sách.

## Kiểm thử và báo cáo

Nếu tái hiện được lỗi, bổ sung kiểm thử thất bại trước khi sửa. Chạy lại các lệnh sau từ thư mục dự án.

```powershell
node --expose-gc --test tests/travel-data.test.js
node --expose-gc tests/isolated-server.js --test --test-name-pattern="UI E2E 2:" tests/ui-e2e-2026.test.js
node --expose-gc --test --test-name-pattern="Luồng 2: Thời tiết" tests/audit-2026-comprehensive.test.js
```

Báo cáo nguyên nhân, các trường đã đối chiếu và số lần gọi API. Nếu triển khai, xác minh commit đang ở trạng thái `live` trên Render và kiểm tra lại trên trình duyệt với cùng địa điểm và khoảng ngày. Ghi riêng trường hợp nguồn giới hạn yêu cầu hoặc thời điểm cập nhật dự báo khác nhau.
