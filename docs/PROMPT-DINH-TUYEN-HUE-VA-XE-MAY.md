# Prompt sửa bản đồ và lịch trình Travel Trip

Tái hiện lịch Huế ở cả máy tính và điện thoại. Ngày 1 kiểm tra các chặng ô tô đang chạy tốt. Ngày 2 thử Biển Thuận An → bữa trưa tự chọn → Rú Chá → Cầu Trường Tiền → Quán Hạnh. Ngày 3 chọn xe máy từ Vịnh Lăng Cô và Đầm Lập An → Biển Lăng Cô → hoạt động tự chọn → Đèo Hải Vân – Hải Vân Quan.

## Yêu cầu

1. Phân biệt hoạt động linh hoạt chưa có ghim với điểm bắt buộc. Tìm tuyến trực tiếp giữa hai ghim qua bữa tự chọn hoặc nghỉ linh hoạt và thông báo rõ phần chưa tính. Không nối xuyên qua điểm bắt buộc, điểm đã xác định nhưng bị ẩn, di chuyển liên tỉnh, phà, điểm thiếu thông tin chưa xác định loại. Không coi thời gian ăn, nghỉ là thời gian có thể di chuyển.
2. Phân biệt địa danh với lối tiếp cận. Ưu tiên cổng hoặc giao điểm có nguồn đối chiếu. Không đổi tọa độ thủ công, không coi đường gần nhất là bãi xe. Kiểm tra sai lệch từng điểm bắt đường xe tối đa 100 m, đi bộ 50 m. Từ trên 100 đến 300 m kiểm tra thêm kết nối đi bộ theo mạng đường. Trên 300 đến 1.000 m cần nêu rõ quãng đi bộ và nhắc kiểm tra lối vào. Trên 1.000 m, không có lối đi bộ xác nhận, qua phà hoặc tọa độ mâu thuẫn thì cô lập chặng lỗi, giữ các chặng tốt. Không vẽ đường thẳng thay cho tuyến.
3. Dùng đúng phương tiện. Giữ OSRM cho ô tô, xe đạp và đi bộ. Dùng hồ sơ xe máy thực sự có thể chạy trên bản đồ Leaflet của dự án. Ưu tiên dịch vụ cấu hình được, lưu đệm, giới hạn tần suất, thời gian chờ, chống gọi lặp và không để lộ khóa. Nếu không tìm được tuyến, cho thử lại và mở ứng dụng chỉ đường đúng phương tiện nếu phù hợp. Chỉ dẫn tới ga, sân bay hoặc bến khi có đủ dữ liệu, không vẽ đường ô tô cho tàu, phà, máy bay hoặc xe khách theo tuyến.
4. Đồng bộ bản đồ và dòng thời gian theo cùng trạng thái chặng. Đổi phương tiện phải loại ngay số liệu cũ kể cả ghi chú AI. Tính lại quãng đường, thời gian, cảnh báo, liên kết và so sánh tối ưu từ kết quả đã xác nhận theo phương tiện. Giữ nguyên giờ và điểm cố định. Không áp dụng kết quả cũ khi đổi ngày, lịch hay phương tiện.

## Nghiệm thu

- Kiểm thử tự động bằng dữ liệu giả lập cho trường hợp đúng, lỗi mạng, giới hạn, phản hồi chậm, trung gian bị ẩn, tuyến đi bộ, phà và nhiều chặng. Kiểm thử trình duyệt và đối chiếu hành trình Huế với dịch vụ thật. Không ghi dữ liệu khách lên web.
- Kiểm tra Git, bảo toàn tệp riêng. Commit mã nguồn, kiểm thử và prompt liên quan. Push đồng thời lên main và codex/travel-trip-2027-redesign, không ép ghi đè. So sánh hai nhánh với local, nội dung tệp web và kết quả API sau triển khai. Nêu rõ hạn chế và các lỗi kiểm thử tồn tại từ trước.

## Ghi chú triển khai và kiểm chứng

- Ghim cũ của Rú Chá trong danh mục Huế được nhận diện theo tọa độ và định danh. Điểm đích định tuyến là [nút OSM 7786219653](https://www.openstreetmap.org/node/7786219653) tại giao điểm [đường dân cư](https://www.openstreetmap.org/way/238748731) và [lối tham quan](https://www.openstreetmap.org/way/834086585) vào [rừng ngập mặn](https://www.openstreetmap.org/way/1108111616). Nguồn © OpenStreetMap contributors, ODbL. Không khẳng định tại đây có bãi đỗ. Dữ liệu do người dùng tự chọn được ưu tiên.
- API xe máy gửi các cặp tọa độ đến [Valhalla](https://valhalla.github.io/valhalla/api/route/api-reference/) với hồ sơ motor_scooter. Đặt VALHALLA_ROUTE_URL trên máy chủ bằng URL đầy đủ của endpoint /route nếu dùng dịch vụ riêng. Mặc định dùng [máy chủ công cộng của FOSSGIS](https://valhalla.github.io/valhalla/start/introduction/) với X-Client-Id, tối thiểu 1,1 giây giữa các lượt gửi trên mỗi tiến trình và lưu tạm tuyến tốt 10 phút. Dịch vụ này có giới hạn và đề nghị bên phát hành ứng dụng thông báo qua GitHub Discussions. Khi tăng tải hãy dùng máy chủ riêng.
- Đoạn màu xanh đứt ngắn chỉ biểu diễn hình tuyến đi bộ do nhà cung cấp trả về. Cần kiểm tra thực địa tại nơi đón trả. Tàu, phà, chuyến bay và xe khách phụ thuộc dữ liệu bến, ga và lịch chạy, không quy đổi từ các tuyến lái xe.
