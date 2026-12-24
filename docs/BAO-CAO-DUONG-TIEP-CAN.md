# Bản đồ hành trình và đường tiếp cận

Ngày đối chiếu 24/12/2026. Mốc trước khi sửa là `c6691ef`. Thứ tự Nghệ An dưới đây được dựng lại cho kiểm thử. Không có lịch riêng của người dùng trong mẫu.

## Kết quả trên Chrome với Leaflet và CSS thật

| Dữ liệu | Trước | Sau |
| --- | --- | --- |
| Ngày 1, phản hồi OSRM đã lưu | Đủ 2/2 | Đủ 2/2, 2.558,1 m và 792,5 m, 205 và 138,2 giây |
| Ngày 2, dữ liệu giả lập | Đủ 2/2 | Đủ 2/2 |
| Ngày 3, mẫu cũ không có mã | Chưa có 3/3 | Chưa có 3/3. Khi tên và ghim khớp duy nhất, có thể chọn “Dùng điểm danh mục” và hoàn tác |
| Ngày 3, đúng mã và ghim, phát lại phản hồi OSRM mới | Không có lớp tiếp cận | Đủ 0/3, có một phần 3/3, chưa có 0/3 |
| Ngày 3, cổng và bến giả lập | Không có cơ chế tách | Đủ 2/3 và có một phần 1/3, chỉ tới bến |
| Ngày 3, thêm hình tàu giả lập có nguồn và quyền | Không có cơ chế tách | Đủ 3/3 trong kiểm thử, không cộng giờ chờ |

Bốn ca mới ban đầu đều thất bại. Chạy lại bằng hai lệnh trong prompt được 79 kiểm thử mã nguồn và 9 ca Playwright. Chạy thêm `node --expose-gc --test tests/trip-planner-db.test.js` được 4 ca trên SQLite tạm. Trên Windows cần GC để giải phóng khóa tệp libSQL trước khi dọn bản sao.

API và nền bản đồ được giả lập để đo giao diện. Dùng 200 điểm dọc nét và vùng ghim. Ngày 1 trước và sau có 140/200 mẫu thấy được ở tổng quan desktop và 185/200 khi phóng, tương ứng 107/200 và 172/200 trên mobile. Thu khung 680 xuống 388 px, xoay thiết bị và đổi tab không làm lệch tâm đo được. Không gọi lại định tuyến khi phóng. Khi phóng đoạn cuối Ngày 3 thấy 193/200 mẫu trên đường xe thực đã lưu, 189/200 trong mẫu bến giả lập. Ảnh được tạo trong `reports/planner-map`, bản trước lưu riêng ở `reports/access-routes`.

## Những đoạn có bằng chứng

- [Du lịch Cửa Lò](https://dulichcualo.nghean.gov.vn/chi-tiet-diem-tham-quan?ID=56) mô tả phía tây Lan Châu nối đất liền. [Nút đường 9829695336](https://www.openstreetmap.org/node/9829695336) nối [nhánh vào](https://www.openstreetmap.org/way/1071155021) và [nhánh ra](https://www.openstreetmap.org/way/1071155020). OSRM trả 712,2 m từ ghim Biển Cửa Lò đến nút và 7.877,2 m từ nút tới ghim VinWonders. Ghim Lan Châu nằm ngoài đường bờ được vẽ trên [OSM](https://www.openstreetmap.org/way/1071155024). Cần kiểm tra ghim và lối đi bộ, không tự dời ghim.
- [VinWonders](https://vinwonders.com/vi/wonderpedia/news/vin-cua-hoi-co-gi-choi-nghe-an/) và [Du lịch Cửa Lò](https://dulichcualo.nghean.gov.vn/chi-tiet-diem-tham-quan?ID=55) xác nhận cáp treo Bình Minh – Đảo Song Ngư. Đối chiếu [tuyến cáp](https://www.openstreetmap.org/way/1286228646) và [đường Bình Minh](https://www.openstreetmap.org/node/8110011918). OSRM trả 1.287,6 m từ ghim VinWonders đến đường Bình Minh, chiều về 2.334,7 m. Chưa xác nhận cổng ga, lối đi trong khu, thời lượng cáp hoặc đường trên đảo. Chưa có cặp bến và hình tuyến tàu đủ chứng cứ. Không gọi nút đường là bến, cổng hoặc bãi đỗ.
- [Rú Chá](https://www.openstreetmap.org/node/7786219653) là nút giao đường dân cư và đường mòn đã có trong mã trước. Giữ phần đường đến nút, chuyển sang một phần khi chưa đủ bằng chứng cho đoạn cuối.
- Tọa độ nút đường và dữ liệu trích từ [OSRM](https://routing.openstreetmap.de/about.html) sử dụng dữ liệu © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Không có kiểm tra thực địa. Đường có thể đổi theo thời điểm, nhà cung cấp hoặc hạn chế tại chỗ.

Mẫu gốc có độ lệch 9,2 / 414,7 / 8,5 / 3.643,1 m. Đường bộ 0 m, 0 giây không chứng minh đi bộ được. Cờ phà bằng 0 cũng không chứng minh ô tô ra đảo. Lỗi ghim che đường khác với độ lệch này. Nền, khung, bộ lọc, phản hồi đến muộn, phương tiện và cảnh báo API có kiểm thử riêng.

## Quản trị dữ liệu

1. Chạy `node scripts/audit-planner-access.js`. Chương trình chỉ đọc SQLite cục bộ và xuất `reports/access-routes/catalogue.csv` cùng JSON. Danh sách gồm ứng viên đang hoạt động, trừ nơi đóng cửa, cộng các địa danh khác mã trong danh mục hợp nhất. Có 2.272 mã thuộc 34 đơn vị, 3 mã có nút đường đã đối chiếu, 2.269 mã chưa có hồ sơ lối riêng, trong đó 1.540 mã thiếu ghim đã xác minh. Đây là số mã, không phải số địa điểm đã thử tìm đường. Nhiều nơi có thể đi thẳng. Tên chỉ dùng để ưu tiên rà soát.
2. Chuẩn bị bản JSON đầy đủ theo cấu trúc `catalogue` của `public/js/planner-access.js`. Mỗi lối cần mã ổn định, đúng mã chi nhánh và ghim, loại, tọa độ, chiều, phương tiện, nguồn HTTPS, ngày, trạng thái và phiên bản. Chỉ đặt `allowDirect` khi đã kiểm tra khả năng đi thẳng. Nút đường `approach` luôn có mô tả đoạn thiếu. Kiểm tra vật cản, đường cấm, một chiều và dữ liệu quản trị trước khi duyệt.
3. Bến cần cùng địa danh và tuyến, đúng đầu đất liền hoặc đảo. Khai báo riêng từng chiều trong `crossings` với `from`, `to`, `line`, nguồn, ngày và danh sách `vehicles`. Mảng rỗng chỉ chở khách. Hình tuyến trong `geometry` cần đường thực theo thứ tự [vĩ độ, kinh độ], mét, giây, nguồn, phiên bản, ngày và giấy phép riêng. Thiếu hình thì giữ liên kết và các đoạn độc lập. Không đảo hình tuyến.
4. Chạy `node scripts/audit-planner-access.js du-thao.json`. Đọc `preview.json` để so sánh mã thêm, đổi, xóa và lỗi. Lệnh không nhập dữ liệu. Rà soát bằng chứng thủ công, tăng phiên bản mục thay đổi rồi cập nhật hằng danh mục trong mã bằng Git, chạy lại kiểm thử và đối chiếu. Hoàn tác bằng khôi phục phiên bản danh mục trước trong một commit mới. Không cần migration hoặc ghi đè DB.
5. Dữ liệu khách và AI không cấp quyền xác minh. Lịch chỉ tham chiếu lựa chọn theo chiều. Mở lại kiểm tra lựa chọn theo danh mục hiện hành. Khi đổi địa điểm, xóa liên kết cũ. “Báo sai vị trí” chỉ mở biểu mẫu hỗ trợ để khách tự xem và gửi.

## Phạm vi mã

- `public/js/planner-access.js`, `backend/services/coordinate-review.js`, `backend/services/itinerary.service.js`, `api/services/trip-planner.db.js` phục vụ tra danh mục, tạo lịch, lưu và mở lại. Tìm kiếm và gợi ý dùng chung hàm metadata hiện có.
- `public/js/planner-map.js`, `public/js/planner-model.js`, `public/js/pages/planner.js`, `public/js/hotline.js`, `public/planner.html`, `public/css/07-pages/planner-map.css` quản lý lớp, trạng thái, thao tác và thời gian. Chặng có một phần không có tổng mét hoặc giây. Tối ưu tự động bỏ qua ngày có chuyển tiếp đặc biệt.
- `api/routes/travel-data.db.js` chuyển tiếp giới hạn nhà cung cấp. Không đổi hồ sơ xe máy Valhalla. Giữ ngưỡng xe 100 m, đi bộ 50 m, ngân sách 9 lượt cho mỗi nhóm và thời hạn bộ nhớ đệm 10 phút.
- `scripts/audit-planner-access.js` và các ca trong `tests/planner-map.test.js`, `tests/planner-map-browser.test.js`, `tests/planner-frontend.test.js`, `tests/travel-data.test.js`. Hai bộ dữ liệu mới ở `tests/fixtures/nghe-an-approaches.json` và `tests/fixtures/planner-access.js` tách biệt dữ liệu thực và giả lập.
