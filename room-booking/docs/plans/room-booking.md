# Plan: Đặt lịch phòng họp tầng 3

**Spec:** `docs/specs/room-booking.md`
**Hợp đồng tham chiếu:** `docs/contract.md` (giữ nguyên, không sửa)
**Ràng buộc thực hiện:** Node thuần (CommonJS), không cài gói npm; chỉ đọc/ghi dữ liệu qua `readData`/`writeData` của `src/store.js` và lấy ngày hôm nay qua `today()` của `src/dates.js`. Không sửa `data/`, `scripts/`, `package.json`, `test/contract.test.js`, `docs/contract.md`, hoặc tệp spec đã duyệt.

---

### Task 1: Thêm hàm trợ giúp giờ, ngày làm việc và lệnh `rooms`

**Files:**
- Modify: `src/dates.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `weekday` (`src/dates.js`), `readData` (`src/store.js`)
- Produces: `parseTime(s)`, `formatTime(totalMinutes)`, `endTime(start, minutes)`, `isWorkday(dateStr)` trong `src/dates.js`; `cmdRooms()` và khung điều phối `run(params)` trong `src/app.js`

**Các bước:**
1. Trong `src/dates.js`, thêm và export 4 hàm (giữ nguyên các hàm đã có):
   - `parseTime(s)`: kiểm tra chuỗi `/^\d{2}:\d{2}$/` với giờ `00`–`23`, phút `00`–`59`; trả tổng số phút từ `00:00` hoặc `null`.
   - `formatTime(totalMinutes)`: đổi tổng số phút về chuỗi `HH:MM` (đệm 2 chữ số).
   - `endTime(start, minutes)`: trả về `formatTime(parseTime(start) + minutes)`.
   - `isWorkday(dateStr)`: dùng `weekday(dateStr)`, trả `true` nếu khác `T7` và `CN`.
2. Trong `src/app.js`, import `readData` từ `./store`, viết `cmdRooms()` đọc `readData('rooms')` và định dạng mỗi dòng `${r.code} | ${r.name} | ${r.seats} chỗ` (mã thoát 0).
3. Trong `run(params)`, điều phối `cmd === 'rooms'` gọi `cmdRooms()`, các trường hợp còn lại trả `{ code: 1, errors: USAGE }`.
4. Chạy các lệnh kiểm bên dưới và dừng lại để người làm đọc `git diff` (không commit).

**Kiểm tra (phủ tiêu chí 1):**
- Run: `node scripts/try.js rooms`
  Expected:
  ```text
  R301 | Sen | 4 chỗ
  R302 | Mai | 8 chỗ
  R303 | Đào | 12 chỗ
  mã thoát 0
  ```
- Run: `npm test`
  Expected: `3 pass, 17 fail`

---

### Task 2: Cài đặt lệnh `schedule` xem lịch đặt theo ngày

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`endTime`, khung điều phối `run`), `today`, `isDate`, `formatDate` (`src/dates.js`), `readData` (`src/store.js`)
- Produces: `cmdSchedule(args)` trong `src/app.js`

**Các bước:**
1. Trong `src/app.js`, import `today`, `isDate`, `formatDate`, `endTime` từ `./dates`.
2. Viết `cmdSchedule(args)`:
   - Lấy `date = args[0] ? args[0].trim() : today()`.
   - Nếu `!isDate(date)` trả `{ code: 1, errors: [`Ngày không hợp lệ: ${date}`] }`.
   - Đọc `rooms = readData('rooms')` và `bookings = readData('bookings')`, lọc các lịch có `b.date === date`.
   - Nếu rỗng trả `{ code: 0, lines: [`Ngày ${formatDate(date)} không có lịch đặt`] }`.
   - Sắp xếp theo `b.start` tăng dần, cùng giờ thì theo `b.room` tăng dần; mỗi dòng định dạng `${b.code} | ${b.room} ${room.name} | ${b.start}-${endTime(b.start, b.minutes)} | ${b.booked_by} | ${b.people} người`.
3. Nối nhánh `cmd === 'schedule'` vào `run(params)`.
4. Chạy các lệnh kiểm bên dưới và dừng lại để người làm đọc `git diff` (không commit).

**Kiểm tra (phủ tiêu chí 2, 3, 4, 5):**
- Run: `node scripts/try.js schedule`
  Expected:
  ```text
  D002 | R302 Mai | 08:30-10:00 | Thảo | 6 người
  D003 | R303 Đào | 14:00-16:00 | Quân | 10 người
  mã thoát 0
  ```
- Run: `node scripts/try.js schedule 2026-12-21`
  Expected:
  ```text
  D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người
  D005 | R302 Mai | 09:30-10:30 | Vy | 5 người
  D008 | R301 Sen | 10:00-10:30 | Long | 2 người
  D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người
  mã thoát 0
  ```
- Run: `node scripts/try.js schedule 2026-12-19`
  Expected:
  ```text
  Ngày 19/12/2026 không có lịch đặt
  mã thoát 0
  ```
- Run: `node scripts/try.js schedule 2026-02-30`
  Expected:
  ```text
  Ngày không hợp lệ: 2026-02-30
  mã thoát 1
  ```
- Run: `npm test`
  Expected: `6 pass, 14 fail`

---

### Task 3: Cài đặt lệnh `book` phần kiểm tra đầu vào cơ bản và lưu lịch mới

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`parseTime`, `endTime`), Task 2 (`cmdSchedule`), `writeData` (`src/store.js`)
- Produces: `nextBookingCode(bookings)`, `validateBookInput(args, rooms)`, `cmdBook(args)` trong `src/app.js`

**Các bước:**
1. Import thêm `writeData` từ `./store`, `parseTime` từ `./dates`.
2. Viết `nextBookingCode(bookings)`: lấy số lớn nhất trong các mã `D<số>` hiện có (0 nếu rỗng), trả `'D' + String(max + 1).padStart(3, '0')`.
3. Viết `validateBookInput(args, rooms)` kiểm đúng thứ tự bước 1–6 của `docs/contract.md`:
   - Thiếu tham số (`args.length < 6` hoặc tên người đặt sau khi ghép rỗng) → `Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>`.
   - `rawRoom = args[0].trim()`, tìm phòng `r.code === rawRoom.toUpperCase()`. Không thấy → `Không có phòng ${rawRoom}`.
   - `date = args[1].trim()`, `!isDate(date)` → `Ngày không hợp lệ: ${date}`.
   - `start = args[2].trim()`, `startMin = parseTime(start)`, nếu `startMin === null || startMin % 30 !== 0` → `Giờ không hợp lệ: ${start} (cần HH:MM, phút 00 hoặc 30)`.
   - `rawMinutes = args[3].trim()`, không khớp `/^\d+$/` hoặc `minutes < 30 || minutes > 240 || minutes % 30 !== 0` → `Số phút không hợp lệ: ${rawMinutes} (bội của 30, từ 30 đến 240)`.
   - `rawPeople = args[4].trim()`, không khớp `/^\d+$/` hoặc `Number(rawPeople) < 1` → `Số người không hợp lệ: ${rawPeople}`.
4. Viết `cmdBook(args)`: gọi `validateBookInput`, tạo bản ghi mới, đẩy vào `bookings`, ghi qua `writeData('bookings', bookings)`, in `Đã đặt ${code}: ${room.code} ${room.name}, ${formatDate(date)} ${start}-${endTime(start, minutes)}, ${people} người` (mã thoát 0).
5. Nối nhánh `cmd === 'book'` vào `run(params)`.
6. Chạy các lệnh kiểm bên dưới và dừng lại để người làm đọc `git diff` (không commit).

**Kiểm tra (phủ tiêu chí 6, 7, 8, 9, 10, 11, 12, 13, 14):**
- Run: `node scripts/try.js book r302 2026-12-21 10:30 60 5 Nguyễn Văn An`
  Expected:
  ```text
  Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người
  mã thoát 0
  ```
- Run: `node scripts/try.js book R301 2026-12-18 16:00 120 4 Minh`
  Expected:
  ```text
  Đã đặt D010: R301 Sen, 18/12/2026 16:00-18:00, 4 người
  mã thoát 0
  ```
- Run: `node scripts/try.js book R302 2026-12-21 10:30 60 5 Hà + schedule 2026-12-21`
  Expected:
  ```text
  Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người
  mã thoát 0
  D010 | R302 Mai | 10:30-11:30 | Hà | 5 người
  mã thoát 0
  ```
- Run: `node scripts/try.js book R301 2026-12-22 09:00`
  Expected:
  ```text
  Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>
  mã thoát 1
  ```
- Run: `node scripts/try.js book r399 2026-12-22 09:00 60 2 Hà`
  Expected:
  ```text
  Không có phòng r399
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-02-30 09:00 60 2 Hà`
  Expected:
  ```text
  Ngày không hợp lệ: 2026-02-30
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-22 09:15 60 2 Hà`
  Expected:
  ```text
  Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-22 09:00 45 2 Hà`
  Expected:
  ```text
  Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-22 09:00 60 0 Hà`
  Expected:
  ```text
  Số người không hợp lệ: 0
  mã thoát 1
  ```
- Run: `npm test`
  Expected: `12 pass, 8 fail`

---

### Task 4: Bổ sung quy định tầng 3 và kiểm tra trùng lịch cho lệnh `book`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`isWorkday`, `parseTime`, `endTime`), Task 3 (`validateBookInput`, `cmdBook`), `daysBetween`, `today`, `formatDate` (`src/dates.js`)
- Produces: `validateBookRules(parsed, bookings)` trong `src/app.js`

**Các bước:**
1. Import thêm `daysBetween`, `isWorkday` từ `./dates`.
2. Viết `validateBookRules(parsed, bookings)` kiểm đúng thứ tự bước 7–11 của `docs/contract.md`:
   - Ngày trước hôm nay (`daysBetween(today(), date) < 0`) → `Không đặt được ngày đã qua: ${formatDate(date)}`.
   - Cuối tuần (`!isWorkday(date)`) → `Phòng chỉ mở thứ Hai đến thứ Sáu`.
   - Bắt đầu trước `08:00` hoặc kết thúc sau `18:00` (`startMin < 480 || startMin + minutes > 1080`) → `Ngoài giờ mở cửa 08:00-18:00`.
   - Quá số chỗ (`people > room.seats`) → `Phòng ${room.code} ${room.name} chỉ có ${room.seats} chỗ`.
   - Chồng giờ cùng phòng cùng ngày (`startMin < bEnd && bStart < startMin + minutes`, sát giờ không tính trùng): sắp các lịch trùng theo `b.start` tăng dần và báo lịch đầu tiên `Trùng lịch ${first.code} (${first.start}-${endTime(first.start, first.minutes)}) của ${first.booked_by}`.
3. Gọi `validateBookRules` trong `cmdBook` trước `writeData`; nếu có lỗi trả mã thoát 1 và giữ nguyên dữ liệu.
4. Chạy các lệnh kiểm bên dưới và dừng lại để người làm đọc `git diff` (không commit).

**Kiểm tra (phủ tiêu chí 15, 16, 17, 18, 19, 20, 21):**
- Run: `node scripts/try.js book R301 2026-12-17 15:00 60 2 Hà`
  Expected:
  ```text
  Không đặt được ngày đã qua: 17/12/2026
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-19 09:00 60 2 Hà`
  Expected:
  ```text
  Phòng chỉ mở thứ Hai đến thứ Sáu
  mã thoát 1
  ```
- Run: `node scripts/try.js book R303 2026-12-22 17:30 60 4 Hà`
  Expected:
  ```text
  Ngoài giờ mở cửa 08:00-18:00
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-22 09:00 60 6 Hà`
  Expected:
  ```text
  Phòng R301 Sen chỉ có 4 chỗ
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-21 09:30 60 3 Hà`
  Expected:
  ```text
  Trùng lịch D004 (09:00-10:00) của Khánh
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-19 17:30 60 99 Hà`
  Expected:
  ```text
  Phòng chỉ mở thứ Hai đến thứ Sáu
  mã thoát 1
  ```
- Run: `node scripts/try.js book R301 2026-12-21 09:30 60 3 Hà + schedule 2026-12-21`
  Expected:
  ```text
  Trùng lịch D004 (09:00-10:00) của Khánh
  mã thoát 1
  D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người
  mã thoát 0
  ```
- Run: `npm test`
  Expected: `17 pass, 3 fail`

---

### Task 5: Cài đặt lệnh `cancel` hủy lịch đặt

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (khung điều phối `run`), `readData`, `writeData` (`src/store.js`), `today`, `daysBetween` (`src/dates.js`)
- Produces: `cmdCancel(args)` trong `src/app.js`

**Các bước:**
1. Viết `cmdCancel(args)` kiểm đúng thứ tự bước 1–3 của `docs/contract.md`:
   - Thiếu mã (`args.length < 1 || !args[0].trim()`) → `Cách dùng: node src/app.js cancel <mã đặt>`.
   - Tìm `idx` trong `bookings` có `b.code === rawCode.toUpperCase()`. Không thấy → `Không có lịch đặt ${rawCode}` (giữ nguyên chữ gõ đã trim).
   - Nếu `daysBetween(today(), bookings[idx].date) < 0` → `Không hủy được lịch đã qua: ${bookings[idx].code}`.
   - Hợp lệ: xóa phần tử tại `idx`, gọi `writeData('bookings', bookings)`, trả `Đã hủy ${code}` (mã thoát 0).
2. Nối nhánh `cmd === 'cancel'` vào `run(params)`.
3. Chạy các lệnh kiểm bên dưới và dừng lại để người làm đọc `git diff` (không commit).

**Kiểm tra (phủ tiêu chí 22, 23, 24, 25, 26):**
- Run: `node scripts/try.js cancel d005`
  Expected:
  ```text
  Đã hủy D005
  mã thoát 0
  ```
- Run: `node scripts/try.js cancel D002 + schedule 2026-12-18`
  Expected:
  ```text
  Đã hủy D002
  mã thoát 0
  D003 | R303 Đào | 14:00-16:00 | Quân | 10 người
  mã thoát 0
  ```
- Run: `node scripts/try.js cancel`
  Expected:
  ```text
  Cách dùng: node src/app.js cancel <mã đặt>
  mã thoát 1
  ```
- Run: `node scripts/try.js cancel d099`
  Expected:
  ```text
  Không có lịch đặt d099
  mã thoát 1
  ```
- Run: `node scripts/try.js cancel D001`
  Expected:
  ```text
  Không hủy được lịch đã qua: D001
  mã thoát 1
  ```
- Run: `npm test`
  Expected: `20 pass, 0 fail`

---

### Task 6: Cài đặt lệnh mở rộng `free` tra phòng trống theo buổi và cập nhật hướng dẫn

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`parseTime`, `formatTime`, `isWorkday`, khung điều phối `run`), `readData` (`src/store.js`), `today`, `isDate`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `freeSlotsInWindow(roomBookings, winStart, winEnd)`, `cmdFree(args)` trong `src/app.js`; dòng lệnh `free` trong `USAGE` và `AGENTS.md`

**Các bước:**
1. Trong `src/app.js`, import thêm `formatTime` từ `./dates` và thêm vào cuối mảng `USAGE`:
   `'  node src/app.js free <ngày> <buổi> [số người]                                   xem phòng trống theo buổi'`
2. Viết `freeSlotsInWindow(roomBookings, winStart, winEnd)`: cắt các lịch bận theo đoạn `[winStart, winEnd]`, sắp xếp tăng dần theo giờ bắt đầu, lấy các khoảng trống còn lại và định dạng `${formatTime(s)}-${formatTime(e)}`.
3. Viết `cmdFree(args)` kiểm lỗi theo đúng thứ tự trong spec:
   - Thiếu (< 2) hoặc thừa (> 3) tham số → `Cách dùng: node src/app.js free <ngày> <buổi> [số người]`.
   - Ngày không hợp lệ → `Ngày không hợp lệ: ${date}`.
   - Buổi khác `sang`/`chieu` (không phân biệt hoa thường) → `Buổi không hợp lệ: ${rawSession} (chỉ nhận sang hoặc chieu)`.
   - Nếu có `[số người]` không phải số nguyên dương ≥ 1 → `Số người không hợp lệ: ${rawPeople}`.
   - Ngày trước hôm nay → `Không tra được ngày đã qua: ${formatDate(date)}`.
   - Cuối tuần → `Phòng chỉ mở thứ Hai đến thứ Sáu`.
   - Lọc phòng có `r.seats >= minPeople` (mặc định 1), tính các khoảng trống trong buổi (`sang`: `08:00-12:00`, `chieu`: `13:00-18:00`). In mỗi phòng còn trống theo dạng `${r.code} ${r.name} (${r.seats} chỗ) | ${slots.join(', ')}`; nếu không có phòng nào, in `Không có phòng trống buổi ${label} ${formatDate(date)}` (mã thoát 0).
4. Nối nhánh `cmd === 'free'` vào `run(params)`.
5. Trong `AGENTS.md`, thêm dòng ví dụ `` `node scripts/try.js free 2026-12-21 sang` `` vào mục `## Lệnh`.
6. Chạy các lệnh kiểm bên dưới và dừng lại để người làm đọc `git diff` (không commit).

**Kiểm tra (phủ tiêu chí 27, 28, 29, 30, 31, 32, 33, 34):**
- Run: `node scripts/try.js free 2026-12-21 sang`
  Expected:
  ```text
  R301 Sen (4 chỗ) | 08:00-09:00, 10:30-12:00
  R302 Mai (8 chỗ) | 08:00-09:30, 10:30-12:00
  R303 Đào (12 chỗ) | 08:00-12:00
  mã thoát 0
  ```
- Run: `node scripts/try.js free 2026-12-18 CHIEU 8`
  Expected:
  ```text
  R302 Mai (8 chỗ) | 13:00-18:00
  R303 Đào (12 chỗ) | 13:00-14:00, 16:00-18:00
  mã thoát 0
  ```
- Run: `node scripts/try.js free 2026-12-21 chieu 15`
  Expected:
  ```text
  Không có phòng trống buổi chiều 21/12/2026
  mã thoát 0
  ```
- Run: `node scripts/try.js free 2026-12-21`
  Expected:
  ```text
  Cách dùng: node src/app.js free <ngày> <buổi> [số người]
  mã thoát 1
  ```
- Run: `node scripts/try.js free 2026-12-21 toi`
  Expected:
  ```text
  Buổi không hợp lệ: toi (chỉ nhận sang hoặc chieu)
  mã thoát 1
  ```
- Run: `node scripts/try.js free 2026-12-17 sang`
  Expected:
  ```text
  Không tra được ngày đã qua: 17/12/2026
  mã thoát 1
  ```
- Run: `node scripts/try.js free 2026-12-19 chieu`
  Expected:
  ```text
  Phòng chỉ mở thứ Hai đến thứ Sáu
  mã thoát 1
  ```
- Run: `node scripts/try.js delete-all`
  Expected:
  ```text
  Cách dùng:
    node src/app.js rooms                                                           danh sách phòng
    node src/app.js schedule [YYYY-MM-DD]                                           lịch đặt của một ngày
    node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>   đặt phòng
    node src/app.js cancel <mã đặt>                                                 hủy một lịch đặt
    node src/app.js free <ngày> <buổi> [số người]                                   xem phòng trống theo buổi
  mã thoát 1
  ```
- Run: `npm test`
  Expected: `20 pass, 0 fail`
