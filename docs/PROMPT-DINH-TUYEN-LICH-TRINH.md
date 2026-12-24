# Prompt triển khai định tuyến cho Travel Trip

Hãy sửa chức năng Lập kế hoạch của Travel Trip trên cả desktop và mobile. Tái hiện ca Hải Phòng với Khu di tích Bạch Đằng Giang (Tràng Kênh) → Quán Bánh đa cua Bà Cụ → Đảo Vũ Yên. Khi chọn ô tô, người dùng cần biết chặng nào đã có tuyến, chặng nào cần kiểm tra cổng vào. Không dùng 12,9 km giữa hai ghim làm quãng đường lái xe.

## Dữ liệu và quy tắc

1. Soát dữ liệu từ hoạt động, API chỉ đường, bộ nhớ đệm đến Leaflet, danh sách chặng, dòng thời gian và tối ưu. Giữ phân biệt ghim địa danh với cổng, bãi đỗ hoặc bến đã xác minh. Không tự di chuyển ghim, đoán cổng, nâng ngưỡng bắt đường hoặc sửa dữ liệu thật khi thiếu nguồn.
2. Kiểm tra tọa độ, thứ tự trục, trạng thái xác minh, số điểm, từng điểm bắt đường (tối đa 100 m, đi bộ 50 m), hình tuyến và số liệu từng chặng. Không nối tắt qua hoạt động bị ẩn, điểm thiếu tọa độ hay điểm bị chặn. Không định tuyến khi hai điểm trùng nhau.
3. Ưu tiên dịch vụ có cấu hình, dự phòng bằng OSRM đúng phương tiện. Không dùng kết quả ô tô cho xe máy, xe khách, tàu hỏa hay máy bay. Nếu chưa hỗ trợ, giải thích rõ và chỉ mở liên kết ngoài đúng phương tiện khi hai đầu đủ điều kiện. Không tự coi tên có chữ “đảo” là phải đi phà. Với đảo có cầu và điểm tiếp cận hợp lệ, tìm đường bình thường. Với chặng cần tàu/phà, hướng dẫn kiểm tra bến và lịch chạy. Không vẽ đường thẳng qua biển.
4. Gom điểm liên tiếp cùng ngày, cùng phương tiện. Nếu điểm bắt đường quá xa, cô lập các chặng liền kề rồi tìm tiếp tuyến cho phần còn lại. Nếu không có đường cho cả nhóm, thử nhóm nhỏ hơn với giới hạn yêu cầu. Không nhân số yêu cầu khi mất mạng, bị giới hạn tần suất hoặc dịch vụ gặp sự cố. Có thời hạn chờ, lưu tạm kết quả tốt theo phương tiện và tọa độ có thứ tự. Hủy phản hồi cũ khi đổi ngày, phương tiện hoặc lịch.
5. Hiển thị đồng nhất trên bản đồ và dòng thời gian. Chỉ vẽ hình tuyến do nhà cung cấp trả về. Chỉ hiển thị km, thời gian và cảnh báo trên 20 km với dữ liệu hợp lệ. Khi thất bại, giữ ghim, thông báo cụ thể và cho thử lại khi phù hợp. Giữ kiểm tra chồng giờ độc lập. Không quy đổi đường chim bay ra thời gian đi đường, kể cả lúc tải hoặc khi API lỗi.
6. Có thể dùng Haversine nội bộ để lọc và tạo phương án. Không quảng cáo tiết kiệm từ số đo này. So sánh chặng có tuyến trước và sau, giữ nguyên bữa ăn, giờ, hoạt động cố định, ngày và khả năng hoàn tác. Thiếu thông tin để so sánh thì giữ lịch hiện tại. Giữ chức năng khám phá tỉnh lân cận độc lập.

## Nghiệm thu và phát hành

- Kiểm thử nhóm có ghim lệch 315 m, ghim giữa sai, lỗi mạng, không có tuyến, đổi nhanh ngày và phương tiện, thử lại, ghim ẩn, tọa độ sai, đảo có cầu, phà, mốc 50/100 m và 20 km, phương án không thực sự ngắn hơn. Không gửi tọa độ riêng tư hoặc khóa API vào báo cáo.
- Chạy kiểm thử tự động và kiểm tra trình duyệt. Đảm bảo khi dịch vụ lỗi không xuất hiện nét đứt hay số liệu thay thế. Không tạo dữ liệu giả trên máy chủ thật.
- Lấy cập nhật từ Git trước khi tích hợp, giữ thay đổi riêng của người dùng. Chỉ commit các tệp liên quan, push an toàn lên main và codex/travel-trip-2027-redesign, không force push. Đối chiếu mã commit hai nhánh, tài nguyên local và web cùng hành vi API sau triển khai. Nêu rõ phần đã kiểm tra, giới hạn dữ liệu cùng hướng xử lý tiếp theo nếu cần.
