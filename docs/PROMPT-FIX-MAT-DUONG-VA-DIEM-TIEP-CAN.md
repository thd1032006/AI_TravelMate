# Prompt sửa tình trạng mất đường và bổ sung điểm tiếp cận trên Bản đồ hành trình

Hãy trực tiếp sửa và kiểm thử Travel Trip / AI TravelMate. Phạm vi chính là Bản đồ hành trình trên `public/planner.html` và dữ liệu định tuyến phục vụ trang này. Tạo kiểm thử tái hiện trước khi sửa, triển khai trên mã thật, kiểm tra trình duyệt và báo cáo bằng tiếng Việt. Bảo toàn dữ liệu chuyến đi và các thay đổi riêng của người dùng.

## Trải nghiệm cần đạt

Ở chế độ Ô tô → Tất cả ngày, người dùng nhìn được phần hành trình thực sự đi được, biết đoạn nào còn thiếu và có cách xử lý ngay. Ví dụ, nếu đã xác minh được đường xe đến đúng bến nhưng chưa có hình tuyến tàu ra đảo, vẫn hiện đường xe đến bến. Tại đó hiện ghim bến và dòng “Đã có đường đến bến · Chưa xác minh tuyến tàu”. Giữ ghim đảo tại vị trí gốc. Không dựng nét nối hai đầu qua biển.

Đo riêng ba trạng thái **đủ tuyến**, **có một phần** và **chưa có tuyến**. Chỉ công nhận đủ tuyến khi mọi đoạn bắt buộc giữa hai điểm đã được xác minh. Không biến cảnh báo thành thành công chỉ để tăng tỷ lệ phủ đường. Không có bằng chứng thì giữ khoảng trống và đưa ra hành động cụ thể.

## 1. Tái hiện và tìm nguyên nhân

- Bắt đầu từ bản sửa `0fe5468` hoặc phiên bản mới hơn. Đọc `public/js/planner-map.js`, `public/js/pages/planner.js`, `public/js/planner-model.js`, `public/css/07-pages/planner-map.css`, `api/routes/travel-data.db.js`, `api/services/motorbike-routing.js` và các kiểm thử bản đồ hiện hành.
- Dùng ba ngày Nghệ An trong `tests/planner-map-browser.test.js` và mẫu `tests/fixtures/vinh-osrm.json`. Ngày 1 có hai chặng 2.558,1 m và 792,5 m dễ bị ghim che. Ngày 2 có hai chặng giả lập để kiểm tra độc lập. Giữ nguyên các kết quả hợp lệ này.
- Ngày 3 theo thứ tự Biển Cửa Lò → Đảo Lan Châu → VinWonders Cửa Hội → Đảo Ngư. Độ lệch mẫu lần lượt là 9,2 m, 414,7 m, 8,5 m và 3.643,1 m. Đi bộ đến Lan Châu từng trả 0 m, 0 giây, hai đầu trùng nhau. Đây chưa phải bằng chứng có đường đi bộ. Cờ `ferry_required = 0` của `poi:16:att:5` cũng chưa xác nhận ô tô tới được Đảo Ngư. Không coi thứ tự dựng lại là lịch gốc.
- Tách nguyên nhân mất nét do ghim, kích thước, bộ lọc, tải nền, lỗi dịch vụ, sai phương tiện, dữ liệu sai và thiếu điểm tiếp cận. Theo dõi từ danh mục → tạo lịch → lưu/mở/chỉnh sửa → điểm gửi đi → phản hồi → lớp Leaflet → thời gian trên lịch. Không ghi khóa, thông tin đăng nhập hoặc hành trình riêng vào nhật ký.

## 2. Bổ sung dữ liệu có căn cứ cho toàn danh mục

1. Rà soát nơi có cổng, bãi đỗ, điểm trả khách, đường đi bộ, bến tàu/phà, nhà ga. Ưu tiên các điểm ảnh hưởng nhiều chặng và bộ Nghệ An. Lập danh sách theo mã địa điểm và chi nhánh, kèm lý do thiếu đường và dữ liệu cần xác minh. Không suy ra phương tiện chỉ từ tên có chữ “đảo”.
2. Kiểm tra `backend/services/coordinate-review.js`, `backend/services/itinerary.service.js`, `api/routes/places.db.js`, `api/services/travel-data.js` và `api/services/trip-planner.db.js`. Phân biệt việc truyền được trường dữ liệu với việc thực sự có bản ghi đã xác minh. Tận dụng `accessPoint`, `accessUnknown`, `coord_status`, `ferry_required` và `ferryRequired`. Tương thích lịch cũ, tránh lưu hai giá trị mâu thuẫn.
3. Nếu cần nhiều lối vào, hỗ trợ danh sách có mã ổn định, loại, tên, tọa độ, phương tiện được phép, chiều đi/đến, liên kết với địa danh, nguồn, thời điểm và trạng thái xác minh. Với tàu/phà, xác minh cả hai bến, đúng tuyến, chiều và khả năng chở xe. Lưu hình tuyến riêng cùng nguồn và quyền sử dụng. Không coi bến gần nhất mặc nhiên phục vụ địa danh.
4. Tra nguồn chính thức của đơn vị vận hành, cơ quan địa phương hoặc dữ liệu bản đồ được phép dùng. Đối chiếu tọa độ, khả năng tiếp cận và vật cản như sông, hàng rào, đường cấm. Điểm bắt đường của dịch vụ chỉ là ứng viên. Không tự gắn nhãn “cổng”, “bãi đỗ” hay “bến” cho điểm đó. Không nhận cờ đã xác minh từ đầu ra AI hoặc dữ liệu do khách tùy ý gửi làm bằng chứng cấp danh mục.
5. Tạo quy trình kiểm tra trước khi ghi, báo cáo chênh lệch, chống trùng, có thể chạy lại và hoàn tác. Ưu tiên dữ liệu quản trị đã xác minh. Nếu cần đổi cấu trúc, dùng migration tương thích ngược và thử trên dữ liệu cô lập. Không chỉnh trực tiếp tệp DB, không đồng bộ đè SQLite lên Turso, không tự ghi dữ liệu sản xuất khi chưa được cho phép. Khi thiếu nguồn, xuất danh sách chờ kiểm tra và hoàn thành phần mã độc lập.

## 3. Tìm đường theo từng đoạn

- Giữ nguyên tọa độ ghim. Lập chuỗi đúng chiều từ điểm đi qua các điểm tiếp cận hợp lệ đến điểm đến. Xét riêng chiều quay ra, đường một chiều, phương tiện được phép và đoạn đi bộ. Không tự đảo hình tuyến đi để dùng cho chiều về. Không tính trùng đoạn chung hoặc giả định người dùng mang xe qua tàu chở khách.
- Ưu tiên tuyến trực tiếp đúng phương tiện nếu đủ điều kiện. Khi có cổng hoặc bến đã xác minh, dùng đúng điểm tiếp cận để định tuyến. Nếu có nhiều lựa chọn, loại các lựa chọn sai phương tiện, sai chiều và sai địa danh trước. So sánh thời gian thật giữa các phương án đủ tuyến. Chỉ dùng khoảng cách thẳng để lọc ứng viên.
- Xác minh từng đoạn độc lập, gồm xe đến cổng/bến, đi bộ tiếp cận, tàu/phà và đường sau khi cập bến. Đoạn nào có hình học hợp lệ thì giữ đoạn đó. Khi thiếu một mắt nối, không kéo dài đoạn bên cạnh. Không nối tắt qua hoạt động bắt buộc, điểm bị ẩn, ghim sai hay qua ngày khác. Duy trì quy tắc bữa nghỉ linh hoạt và điểm trùng.
- Tôn trọng hợp đồng ứng dụng [lat,lng] và GeoJSON [lng,lat]. Kiểm tra hai đầu, điểm giữa, thứ tự, số legs, hình học không suy biến, quãng đường và thời gian hữu hạn dương. Giữ ngưỡng 100 m cho xe và 50 m cho đi bộ. Trường hợp xe lệch 100–1.000 m chỉ chấp nhận kết nối tự động khi đường xe và lối đi bộ đều hợp lệ. Trên 1 km phải có điểm tiếp cận độc lập được xác minh. Không nới ngưỡng, không biến 0 m / 0 giây thành đường đi.
- Google Directions và OSRM chỉ dự phòng theo đúng cấu hình và phương tiện. Xe máy phải có hồ sơ phù hợp như Valhalla `motor_scooter`. Không lấy đường ô tô thay xe máy, đường sắt, máy bay hay tàu. Không suy diễn đường thủy từ hai ghim, tên tuyến hoặc lịch giờ. Nếu chỉ có thông tin bến/lịch, hiển thị thông tin đó kèm nguồn và để trống phần hình học chưa biết.
- Tách lỗi NoRoute, thiếu legs và điểm sai trong ngân sách 9 lần tra mỗi nhóm, tính cả xác minh đi bộ. Không tách hàng loạt khi gặp 429, 5xx, timeout hoặc mất mạng. Tôn trọng Retry-After, gộp yêu cầu trùng, giữ giới hạn tần suất và thời hạn chờ. Luôn kết thúc trạng thái đang tìm đường, phân biệt phần chưa thử với phần đã thất bại.
- Giữ cả hình học, số liệu và nguồn của từng đoạn đã xác nhận. Nếu chỉ có một polyline tổng, chỉ dùng cho đúng nhóm còn khớp. Chỉ tách khi nhà cung cấp cho ranh giới đáng tin cậy. Không chia đều số đỉnh. Dùng bộ nhớ đệm có giới hạn và thời hạn, khóa gồm định danh, thứ tự, phương tiện, chiều, điểm tiếp cận, phiên bản dữ liệu, quy tắc nối và nguồn. Hủy và bỏ phản hồi cũ sau mỗi thao tác bất đồng bộ, kể cả thử lại.
- Ảnh, ghi chú và địa chỉ hiển thị không được hủy yêu cầu hay làm mất nét. Khi thay địa điểm, không giữ cổng của địa điểm cũ. Khi nguồn xác minh thay đổi, bỏ đúng phần hết hiệu lực. Không dùng thời gian một phần để đánh giá kịp giờ, tính tổng toàn hành trình hay quảng cáo tiết kiệm khi tối ưu.

## 4. Giao diện trên desktop và mobile

- Giữ màu theo ngày, số thứ tự và vị trí ghim. Dùng nét liền cho đường xe, nét đứt cho đường đi bộ đã xác minh, nét xanh dương có ký hiệu tàu cho đường thủy đã xác minh. Có chú giải và nhãn văn bản để phân biệt với ngày màu xanh. Không dùng nét đứt làm đường giả.
- Tóm tắt ngay dưới bản đồ, ví dụ “Ngày 3 · 1/3 chặng đủ tuyến · 1 chặng đến bến · 1 chặng cần kiểm tra”. Đây là ví dụ giao diện, phải tính từ dữ liệu thực tế. Một chặng có nhiều phương tiện vẫn chỉ tính một lần.
- Cho xem từng phần của chặng, tên cổng/bến, lý do gián đoạn và thao tác phù hợp như “Xem đoạn đã có”, “Chọn lối vào”, “Kiểm tra bến”, “Thử lại”. Chỉ hiện lựa chọn có dữ liệu thực. Không có lối vào đã xác minh thì cho phép báo sai vị trí hoặc đề nghị quản trị viên xác minh. Lựa chọn cá nhân chỉ áp dụng cho chuyến đi đó, có thể hoàn tác.
- Duy trì “Xem tuyến” và “Thu gọn toàn tuyến”. Tính khung theo hình học và các ghim liên quan, cho phóng riêng đoạn đã xác nhận. Không gọi API để phóng bản đồ. Giữ cụm ghim dễ chọn bằng chuột, bàn phím và cảm ứng. Không tự kéo khung khi phản hồi tới, đổi ảnh, thay kích thước, xoay màn hình hoặc chuyển tab.

## 5. Điều kiện nghiệm thu

Tạo hai bộ dữ liệu độc lập. Bộ gốc phải tiếp tục cho kết quả Ngày 3 là 0/3 nếu không có bằng chứng mới. Bộ giả lập bổ sung lối vào và bến có nguồn thử nghiệm, tuyệt đối không đưa các tọa độ giả lập vào sản phẩm.

| Tình huống | Kết quả bắt buộc |
| --- | --- |
| Lan Châu chưa xác minh, đi bộ 0 m | Giữ cảnh báo, không có nét hoặc phút giả |
| Có cổng đúng chiều và lối đi bộ hợp lệ | Hiện đường xe và đi bộ riêng, cộng chính xác từng đoạn |
| Có bến đã xác minh, chưa có tuyến tàu | Có đường xe đến bến, hiển thị một phần, không tính đủ chặng |
| Có đủ tuyến tàu và hai đầu tiếp cận | Hiện đúng từng phương tiện và chiều, không tự cộng thời gian chờ |
| Đảo có cầu hợp lệ, bến sai tuyến, đường cấm, cổng sai chi nhánh | Không suy ra phà từ tên và không chọn nhầm lối vào |
| Lỗi một đoạn hoặc điểm cách đường hơn 1 km | Đoạn độc lập còn lại vẫn hiển thị, không mất tuyến ngày khác |
| Đổi nhanh ô tô → đi bộ → xe máy, thử lại, sửa ảnh và đảo thứ tự | Không nhận phản hồi cũ, không mất hoặc nhân đôi lớp, timeline đúng |
| Lưu, mở lại và thay địa điểm | Giữ đủ trường và lựa chọn hợp lệ, xóa liên kết cũ khi thay điểm |

Chạy tối thiểu hai lệnh sau và bổ sung kiểm thử mới vào bộ tương ứng.

```sh
node --test tests/planner-map.test.js tests/motorbike-routing.test.js tests/planner-frontend.test.js tests/travel-data.test.js
node --test tests/planner-map-browser.test.js
```

Dùng Playwright với Leaflet và CSS thật, API/tile giả lập, không cần Internet hoặc DB thật. Đo 200 mẫu dọc nét bằng getPointAtLength và getScreenCTM kết hợp vùng ghim. Chụp trước/sau ở tổng quan, khi phóng gần và lúc chỉ có đường đến bến. Kiểm tra đổi ngày, thu từ 680 xuống 388 px, xoay màn hình, chuyển tab, số yêu cầu và độ ổn định tâm bản đồ. Đếm thẻ SVG đơn thuần chưa đủ.

## 6. Bàn giao và đối chiếu phiên bản

Báo cáo tệp đã sửa, nguồn đã dùng, số địa điểm đủ bằng chứng, số còn thiếu, kết quả thực chạy, ảnh trước/sau và rủi ro còn lại. Tách rõ kết quả giả lập với tuyến thực tế. Không tuyên bố đã phủ toàn bộ danh mục từ một ca thử.

Khi được yêu cầu phát hành, kiểm tra các nhánh và thay đổi riêng, chỉ commit phần liên quan, không force push. Đối chiếu SHA local, GitHub và commit đang live trên Render. Kiểm tra HTTP /health, nội dung JS/CSS, phản hồi API đọc và một ca bản đồ ở local lẫn web. Không coi push Git hoặc HTTP 200 đơn lẻ là bằng chứng website đã cập nhật. Nếu không thể kiểm tra bước nào, ghi rõ lý do và phần còn lại.
