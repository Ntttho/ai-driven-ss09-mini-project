# Spec: Đặt lịch phòng họp tầng 3

Người duyệt: Ntttho · Trạng thái: đã duyệt

## User story

Là chị Thảo (lễ tân tầng 3), mình muốn có một chương trình dòng lệnh để xem danh sách phòng, xem lịch đặt theo ngày, đặt phòng, hủy lịch đúng quy định tầng 3 và tra nhanh phòng trống theo buổi (`sang`/`chieu`), để không còn hai nhóm đặt trùng cùng một phòng và trả lời ngay khi đồng nghiệp hỏi "chiều mai còn phòng nào không".

## Tiêu chí chấp nhận

Bốn lệnh hợp đồng (`rooms`, `schedule`, `book`, `cancel`) giữ nguyên đúng theo `docs/contract.md`. Mọi lệnh đọc/ghi dữ liệu qua `readData`/`writeData` (`APP_DATA`), lấy ngày hôm nay qua `today()` (`TODAY`, mặc định trong `scripts/try.js` là thứ Sáu `2026-12-18`). Khi báo lỗi (mã thoát 1), chỉ in đúng một câu bằng `console.error` (riêng lệnh không hợp lệ in khối `Cách dùng:`), không in gì bằng `console.log`, và dữ liệu không đổi.

Quy ước lệnh mở rộng `free <ngày> <buổi> [số người]`:
- Khung buổi cố định: `sang` là `08:00-12:00`, `chieu` là `13:00-18:00` (không phân biệt hoa thường, bỏ khoảng trắng hai đầu).
- `[số người]` (tùy chọn): số nguyên từ 1 trở lên, chỉ hiện các phòng có `seats >= số người`.
- Với mỗi phòng đủ chỗ (theo thứ tự trong `rooms.json`), lấy phần bù của các lịch đã đặt trong khung buổi đó để ra các khoảng giờ trống liên tiếp (các lịch sát nhau được gộp bận). Phòng kín cả buổi không hiển thị.
- Nếu có phòng còn trống: mỗi phòng một dòng `<mã> <tên> (<số chỗ> chỗ) | <khoảng 1>, <khoảng 2>`, mã thoát 0. Nếu không có phòng nào trống hoặc đủ chỗ: in `Không có phòng trống buổi <sáng|chiều> <dd/mm/yyyy>`, mã thoát 0 (không gợi ý giờ hay ngày khác).
- Thứ tự kiểm lỗi của `free` (gặp lỗi đầu tiên thì in `console.error`, mã thoát 1): (1) thiếu (< 2) hoặc thừa (> 3) tham số → `Cách dùng: node src/app.js free <ngày> <buổi> [số người]`; (2) ngày không hợp lệ → `Ngày không hợp lệ: <ngày>`; (3) buổi không hợp lệ → `Buổi không hợp lệ: <buổi> (chỉ nhận sang hoặc chieu)`; (4) số người không phải số nguyên từ 1 → `Số người không hợp lệ: <số người>`; (5) ngày trước hôm nay → `Không tra được ngày đã qua: <dd/mm/yyyy>`; (6) thứ Bảy/Chủ nhật → `Phòng chỉ mở thứ Hai đến thứ Sáu`.

Các tiêu chí kiểm thử với dữ liệu mẫu (`TODAY=2026-12-18`):

1. Xem danh sách phòng: `node scripts/try.js rooms` → `R301 | Sen | 4 chỗ`, `R302 | Mai | 8 chỗ`, `R303 | Đào | 12 chỗ` → mã thoát 0.

2. Xem lịch đặt mặc định hôm nay khi không truyền ngày: `node scripts/try.js schedule` → `D002 | R302 Mai | 08:30-10:00 | Thảo | 6 người`, `D003 | R303 Đào | 14:00-16:00 | Quân | 10 người` → mã thoát 0.

3. Xem lịch đặt một ngày có nhiều lịch (sắp giờ bắt đầu sớm trước, cùng giờ theo mã phòng): `node scripts/try.js schedule 2026-12-21` → `D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người`, `D005 | R302 Mai | 09:30-10:30 | Vy | 5 người`, `D008 | R301 Sen | 10:00-10:30 | Long | 2 người`, `D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người` → mã thoát 0.

4. Xem lịch đặt ngày không có lịch: `node scripts/try.js schedule 2026-12-19` → `Ngày 19/12/2026 không có lịch đặt` → mã thoát 0.

5. Xem lịch đặt với ngày không hợp lệ: `node scripts/try.js schedule 2026-02-30` → `Ngày không hợp lệ: 2026-02-30` → mã thoát 1.

6. Đặt phòng hợp lệ sát giờ kết thúc lịch khác, mã phòng viết thường, người đặt nhiều chữ: `node scripts/try.js book r302 2026-12-21 10:30 60 5 Nguyễn Văn An` → `Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người` → mã thoát 0.

7. Đặt phòng trong ngày hôm nay và kết thúc đúng 18:00 (biên giờ mở cửa và đúng số chỗ tối đa): `node scripts/try.js book R301 2026-12-18 16:00 120 4 Minh` → `Đã đặt D010: R301 Sen, 18/12/2026 16:00-18:00, 4 người` → mã thoát 0.

8. Đặt phòng lưu bền vững vào lịch đặt và hiển thị khi xem lại lịch: `node scripts/try.js book R302 2026-12-21 10:30 60 5 Hà + schedule 2026-12-21` → `Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người`, `D010 | R302 Mai | 10:30-11:30 | Hà | 5 người` → mã thoát 0.

9. Đặt phòng thiếu tham số: `node scripts/try.js book R301 2026-12-22 09:00` → `Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>` → mã thoát 1.

10. Đặt phòng không tồn tại (giữ nguyên chữ người dùng gõ): `node scripts/try.js book r399 2026-12-22 09:00 60 2 Hà` → `Không có phòng r399` → mã thoát 1.

11. Đặt phòng với ngày không có thật: `node scripts/try.js book R301 2026-02-30 09:00 60 2 Hà` → `Ngày không hợp lệ: 2026-02-30` → mã thoát 1.

12. Đặt phòng với giờ không đúng phút 00 hoặc 30: `node scripts/try.js book R301 2026-12-22 09:15 60 2 Hà` → `Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)` → mã thoát 1.

13. Đặt phòng với số phút không hợp lệ: `node scripts/try.js book R301 2026-12-22 09:00 45 2 Hà` → `Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)` → mã thoát 1.

14. Đặt phòng với số người không hợp lệ: `node scripts/try.js book R301 2026-12-22 09:00 60 0 Hà` → `Số người không hợp lệ: 0` → mã thoát 1.

15. Đặt phòng cho ngày đã qua: `node scripts/try.js book R301 2026-12-17 15:00 60 2 Hà` → `Không đặt được ngày đã qua: 17/12/2026` → mã thoát 1.

16. Đặt phòng vào cuối tuần (thứ Bảy): `node scripts/try.js book R301 2026-12-19 09:00 60 2 Hà` → `Phòng chỉ mở thứ Hai đến thứ Sáu` → mã thoát 1.

17. Đặt phòng kết thúc sau 18:00: `node scripts/try.js book R303 2026-12-22 17:30 60 4 Hà` → `Ngoài giờ mở cửa 08:00-18:00` → mã thoát 1.

18. Đặt phòng quá số chỗ: `node scripts/try.js book R301 2026-12-22 09:00 60 6 Hà` → `Phòng R301 Sen chỉ có 4 chỗ` → mã thoát 1.

19. Đặt phòng trùng lịch (chồng hai lịch D004 và D008, phải báo lịch bắt đầu sớm nhất): `node scripts/try.js book R301 2026-12-21 09:30 60 3 Hà` → `Trùng lịch D004 (09:00-10:00) của Khánh` → mã thoát 1.

20. Đặt phòng có nhiều lỗi cùng lúc (thứ tự kiểm lỗi: cuối tuần kiểm trước ngoài giờ và quá số chỗ): `node scripts/try.js book R301 2026-12-19 17:30 60 99 Hà` → `Phòng chỉ mở thứ Hai đến thứ Sáu` → mã thoát 1.

21. Đặt phòng báo lỗi thì dữ liệu giữ nguyên không đổi: `node scripts/try.js book R301 2026-12-21 09:30 60 3 Hà + schedule 2026-12-21` → `Trùng lịch D004 (09:00-10:00) của Khánh`, `D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người` → mã thoát 0.

22. Hủy lịch đặt ngày tương lai (mã viết thường): `node scripts/try.js cancel d005` → `Đã hủy D005` → mã thoát 0.

23. Hủy lịch đặt trong ngày hôm nay và xác nhận đã xóa khỏi lịch: `node scripts/try.js cancel D002 + schedule 2026-12-18` → `Đã hủy D002`, `D003 | R303 Đào | 14:00-16:00 | Quân | 10 người` → mã thoát 0.

24. Hủy lịch thiếu mã đặt: `node scripts/try.js cancel` → `Cách dùng: node src/app.js cancel <mã đặt>` → mã thoát 1.

25. Hủy mã đặt không tồn tại (giữ nguyên chữ người dùng gõ): `node scripts/try.js cancel d099` → `Không có lịch đặt d099` → mã thoát 1.

26. Hủy lịch của ngày đã qua: `node scripts/try.js cancel D001` → `Không hủy được lịch đã qua: D001` → mã thoát 1.

27. Tra phòng trống buổi sáng của ngày làm việc (gộp hai lịch sát nhau D004 và D008 của R301): `node scripts/try.js free 2026-12-21 sang` → `R301 Sen (4 chỗ) | 08:00-09:00, 10:30-12:00`, `R302 Mai (8 chỗ) | 08:00-09:30, 10:30-12:00`, `R303 Đào (12 chỗ) | 08:00-12:00` → mã thoát 0.

28. Tra phòng trống buổi chiều hôm nay, có lọc số người tối thiểu (buổi viết hoa vẫn hợp lệ): `node scripts/try.js free 2026-12-18 CHIEU 8` → `R302 Mai (8 chỗ) | 13:00-18:00`, `R303 Đào (12 chỗ) | 13:00-14:00, 16:00-18:00` → mã thoát 0.

29. Tra phòng trống buổi chiều nhưng không có phòng nào đủ chỗ: `node scripts/try.js free 2026-12-21 chieu 15` → `Không có phòng trống buổi chiều 21/12/2026` → mã thoát 0.

30. Tra phòng trống thiếu tham số buổi: `node scripts/try.js free 2026-12-21` → `Cách dùng: node src/app.js free <ngày> <buổi> [số người]` → mã thoát 1.

31. Tra phòng trống với buổi không hợp lệ: `node scripts/try.js free 2026-12-21 toi` → `Buổi không hợp lệ: toi (chỉ nhận sang hoặc chieu)` → mã thoát 1.

32. Tra phòng trống vào ngày đã qua: `node scripts/try.js free 2026-12-17 sang` → `Không tra được ngày đã qua: 17/12/2026` → mã thoát 1.

33. Tra phòng trống vào cuối tuần (thứ Bảy): `node scripts/try.js free 2026-12-19 chieu` → `Phòng chỉ mở thứ Hai đến thứ Sáu` → mã thoát 1.

34. Gõ lệnh không tồn tại (in khối hướng dẫn có cả lệnh mở rộng): `node scripts/try.js delete-all` → `Cách dùng:`, `xem phòng trống theo buổi` → mã thoát 1.

## Ngoài phạm vi

- Không hỗ trợ chỉnh sửa (đổi giờ, đổi phòng, đổi số người) lịch đã đặt; muốn đổi phải hủy rồi đặt lại.
- Không lưu lịch sử các lịch đã hủy (hủy là xóa khỏi `bookings.json`) và không có chức năng hoàn tác (undo).
- Không hỗ trợ đặt lịch lặp định kỳ (hàng tuần, hàng tháng) hoặc đặt nhiều phòng trong một lệnh.
- Chưa hỗ trợ thêm phòng ở tầng 5 hay thêm, sửa, xóa phòng trong `rooms.json` qua dòng lệnh (chỉ quản lý 3 phòng tầng 3 hiện có).
- Không phân tích ngôn ngữ tự nhiên (như "chiều mai", "sáng thứ Hai") và không gợi ý khung giờ/ngày khác khi hết phòng trống; lệnh `free` chỉ nhận `<ngày>` dạng `YYYY-MM-DD` và `<buổi>` là `sang` (`08:00-12:00`) hoặc `chieu` (`13:00-18:00`), không tính khung nghỉ trưa `12:00-13:00`.
- Không có giao diện web, cơ sở dữ liệu ngoài, đăng nhập/phân quyền hay gửi thông báo sang nhóm chat.
