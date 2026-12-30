# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): room-booking
Bản Antigravity: Antigravity IDE (cập nhật đúng số phiên bản trong Settings nếu cần)
Mô hình agent đã dùng: Gemini (cập nhật đúng tên hiển thị trong IDE nếu cần)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp đề `room-booking` kèm yêu cầu chị Thảo. | Đã đọc `docs/contract.md`, `src/`, `data/`, `scripts/try.js`, `test/contract.test.js`. Hỏi Câu 1: "Khi tra phòng trống, chị Thảo muốn nhập đầu vào theo kiểu nào?" Đưa 3 phương án: A (khung giờ cụ thể — khuyên dùng), B (theo buổi `sang`/`chieu`), C (cả ngày). | Chọn phương án B: tra phòng trống theo buổi `sang`/`chieu`. |
| 2 | Brainstorm | Chọn tra theo buổi `sang`/`chieu`, hỏi về lọc số người và khung giờ buổi. | Hỏi Câu 2: "Chị Thảo có cần lọc theo số người và dùng khung sáng `08:00-12:00`, chiều `13:00-18:00` không?" Đề xuất thêm `[số người]` tùy chọn và không tính khung nghỉ trưa `12:00-13:00`. | Chốt lệnh `free <ngày> <buổi> [số người]`, khung `sang` `08:00-12:00`, `chieu` `13:00-18:00`. |
| 3 | Brainstorm | Đồng ý lọc số người tùy chọn và khung buổi cố định; hỏi cách xử lý ngày sai, cuối tuần, hết phòng. | Trình bày lại thiết kế đầy đủ: ngày quá khứ/cuối tuần báo lỗi giống `book`, hết phòng báo không có và không gợi ý giờ khác, chưa tính phòng tầng 5. Hỏi: "Điều gì sai hoặc còn thiếu?" | Chốt cách xử lý lỗi giống `book`, không gợi ý giờ khác khi hết phòng, chưa tính tầng 5. |
| 4 | Brainstorm | Xác nhận thiết kế đầy đủ, yêu cầu ghi spec vào `docs/specs/room-booking.md` rồi dừng. | Ghi spec vào tệp spec với dòng trạng thái chờ duyệt, đủ 3 mục (`User story`, `Tiêu chí chấp nhận` cho 4 lệnh hợp đồng và lệnh `free`, `Ngoài phạm vi`), không sửa mã nguồn và không commit. | Chốt toàn bộ spec với 4 lệnh hợp đồng giữ nguyên và lệnh mở rộng `free`. |
| 5 | Plan | Gửi nguyên văn lời giao lập plan từ spec đã duyệt `docs/specs/room-booking.md`. | Đọc spec, `docs/contract.md`, `AGENTS.md`, ghi plan 6 task (`Task 1`–`Task 6`) vào `docs/plans/room-booking.md`, mỗi task có `Files`, `Interfaces`, `Run:` và `Expected:` phủ đủ 34 tiêu chí; chưa viết code, chưa commit. | Chốt plan 6 task tuần tự: helper + `rooms`, `schedule`, `book` cơ bản, `book` quy định tầng 3, `cancel`, `free`. |
| 6 | Task 1 | Giao làm Task 1 trong plan `docs/plans/room-booking.md`. | Sửa `src/dates.js` (thêm `parseTime`, `formatTime`, `endTime`, `isWorkday`) và `src/app.js` (thêm `cmdRooms()`, điều phối `run`). Chạy `node scripts/try.js rooms` (3 phòng, mã thoát 0) và `npm test` (3/20 pass). | Chốt mã Task 1 sau khi tự kiểm diff và chạy lại test. |
| 7 | Task 2 | Giao làm Task 2 trong plan `docs/plans/room-booking.md`. | Sửa `src/app.js` thêm `cmdSchedule(args)` mặc định `today()`, sắp xếp theo giờ bắt đầu rồi mã phòng, xử lý ngày trống và ngày sai. Chạy 4 lệnh `schedule` khớp kỳ vọng và `npm test` (6/20 pass). | Chốt mã Task 2 sau khi kiểm diff và các lệnh kiểm. |
| 8 | Task 3 | Giao làm Task 3 trong plan `docs/plans/room-booking.md`. | Sửa `src/app.js` thêm `nextBookingCode`, `validateBookInput` (bước 1–6 hợp đồng), `cmdBook` ghi qua `writeData`. Chạy 9 lệnh `book` khớp kỳ vọng và `npm test` (12/20 pass). | Chốt mã Task 3 sau khi kiểm diff và kết quả lưu lịch. |
| 9 | Task 4 | Giao làm Task 4 trong plan `docs/plans/room-booking.md`. | Sửa `src/app.js` thêm `validateBookRules` (bước 7–11: ngày đã qua, cuối tuần, ngoài giờ 08:00-18:00, quá số chỗ, trùng lịch báo lịch sớm nhất). Chạy 7 lệnh kiểm và `npm test` (17/20 pass). | Chốt mã Task 4 sau khi kiểm thứ tự báo lỗi và dữ liệu không đổi khi lỗi. |
| 10 | Task 5 | Giao làm Task 5 trong plan `docs/plans/room-booking.md`. | Sửa `src/app.js` thêm `cmdCancel(args)` (thiếu mã, không có lịch giữ chữ gõ, lịch đã qua, xóa lịch hợp lệ). Chạy 5 lệnh `cancel` và `npm test` (20/20 pass). | Chốt mã Task 5, toàn bộ 20/20 ca hợp đồng qua. |
| 11 | Task 6 | Giao làm Task 6 trong plan `docs/plans/room-booking.md`. | Sửa `src/app.js` thêm `freeSlotsInWindow`, `cmdFree(args)` và dòng `free` trong `USAGE`; cập nhật ví dụ `free` vào `AGENTS.md`. Chạy 8 lệnh kiểm `free`/`delete-all` và `npm test` (20/20 pass). | Chốt mã Task 6, hoàn thiện đủ 4 lệnh hợp đồng và lệnh mở `free`. |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Đường dẫn tệp spec và dòng trạng thái duyệt | Sửa | Đổi từ `doc/specs/room-booking.md` sang đúng `docs/specs/room-booking.md` khớp `docs/contract.md`, và sửa dòng 3 thành `Người duyệt: Ntttho · Trạng thái: đã duyệt`. |
| 2 | Spec | Các tiêu chí có nhiều dòng đầu ra (tiêu chí 1, 2, 3, 27, 28, 34) và tiêu chí lưu/không đổi dữ liệu | Sửa | Đưa từng dòng kết quả mong đợi vào dấu backtick cùng tiêu chí thay vì khối mã rời, đồng thời bổ sung tiêu chí nối lệnh `+` (8, 21, 23) để kiểm chứng lưu lịch và giữ nguyên dữ liệu khi báo lỗi theo `docs/contract.md`. |
| 3 | Spec | Mục Ngoài phạm vi và phản hồi khi hết phòng | Sửa | Bổ sung rõ chưa tính phòng tầng 5 và không gợi ý giờ khác khi hết phòng, khớp tin nhắn thêm của chị Thảo trong `starter/requirements/room-booking.md`. |
| 4 | Plan | Dòng `**Spec:**`, mục `**Files:**`/`**Interfaces:**` và cú pháp `Run:`/`Expected:` | Sửa | Cập nhật `**Spec:**` thành `docs/specs/room-booking.md`, bổ sung đủ `**Files:**` và `**Interfaces:**` cho cả 6 task, bỏ dấu backtick bọc chữ `Run:`/`Expected:` để đúng khuôn kiểm. |
| 5 | Plan | Thứ tự phụ thuộc 6 task và tiến độ `npm test` | Giữ | Task 1 tạo helper trong `src/dates.js` dùng chung cho Task 2–6; số ca qua `test/contract.test.js` tăng đều 3 → 6 → 12 → 17 → 20/20 và không task nào ôm cả app. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `cd5613d` | Agent | `node scripts/try.js rooms` và `npm test` | In đúng 3 phòng (Sen, Mai, Đào), mã thoát 0; `npm test` 3 pass, 17 fail | Giữ | Đã đọc diff `src/dates.js` và `src/app.js`, chỉ thêm 4 helper giờ/ngày và `cmdRooms`, không chạm `data/`. |
| Task 2 | `be1eaee` | Agent | `node scripts/try.js schedule`, `node scripts/try.js schedule 2026-12-21`, `node scripts/try.js schedule 2026-12-19`, `node scripts/try.js schedule 2026-02-30`, `npm test` | Đủ lịch hôm nay, lịch 21/12 đúng thứ tự, ngày trống và ngày sai đúng câu lỗi; `npm test` 6 pass, 14 fail | Giữ | Đọc diff `src/app.js`, `cmdSchedule` dùng `today()`, `isDate()`, `formatDate()`, `endTime()` đúng quy ước. |
| Task 3 | `053b835` | Agent | `node scripts/try.js book r302 2026-12-21 10:30 60 5 Nguyễn Văn An`, `node scripts/try.js book R302 2026-12-21 10:30 60 5 Hà + schedule 2026-12-21`, các ca lỗi 1–6, `npm test` | Đặt thành công mã `D010`, hiển thị lại trong `schedule`, 6 lỗi đầu vào đúng câu chữ; `npm test` 12 pass, 8 fail | Giữ | Kiểm tra mã phòng viết thường, tên người đặt nhiều chữ và ghi qua `writeData`, `data/` thật giữ nguyên. |
| Task 4 | `926d0c5` | Agent | `node scripts/try.js book R301 2026-12-17 15:00 60 2 Hà`, `node scripts/try.js book R301 2026-12-21 09:30 60 3 Hà + schedule 2026-12-21`, `node scripts/try.js book R301 2026-12-19 17:30 60 99 Hà`, `npm test` | Đủ 5 lỗi quy định tầng 3 đúng thứ tự, báo lịch trùng sớm nhất D004, dữ liệu không đổi khi lỗi; `npm test` 17 pass, 3 fail | Giữ | Kiểm tra diff `validateBookRules`, thứ tự bước 7–11 khớp bảng trong `docs/contract.md`. |
| Task 5 | `bea0fbf` | Agent | `node scripts/try.js cancel d005`, `node scripts/try.js cancel D002 + schedule 2026-12-18`, `node scripts/try.js cancel D001`, `node scripts/try.js cancel d099`, `npm test` | Hủy được lịch hôm nay và tương lai, chặn lịch quá khứ D001, giữ chữ gõ `d099`; `npm test` 20 pass, 0 fail | Giữ | Toàn bộ 20/20 ca test hợp đồng qua, diff gọn chỉ thêm `cmdCancel`. |
| Task 6 | `f918ca9` | Agent | `node scripts/try.js free 2026-12-21 sang`, `node scripts/try.js free 2026-12-18 CHIEU 8`, `node scripts/try.js free 2026-12-21 chieu 15`, `node scripts/try.js free 2026-12-21 toi`, `node scripts/try.js delete-all`, `npm test` | Ra đúng khoảng trống theo buổi (gộp D004+D008), lọc số người, báo lỗi đúng thứ tự, `USAGE` có dòng `free`; `npm test` 20 pass, 0 fail | Sửa | Đọc diff và kiểm thêm dòng lệnh ví dụ `free` trong `AGENTS.md` để mọi lệnh trong `AGENTS.md` chạy được không lỗi ở commit cuối. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Thảo: "Ba phòng họp tầng 3 đang đặt qua nhóm chat, tuần nào cũng có hai nhóm vào cùng một phòng. Em làm chương trình đặt, hủy, xem lịch phòng giúp chị, theo đúng quy định tầng 3. Thêm nữa, nhiều bạn nhắn hỏi chị kiểu "chiều mai còn phòng nào không", chị phải mở lịch từng phòng ra dò."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/room-booking.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2

Mình chọn phương án B tra phòng trống theo buổi (`sang`/`chieu`).

### Lượt 3

Đồng ý thêm `[số người]` tùy chọn và khung cố định sáng `08:00-12:00`, chiều `13:00-18:00`. Hết phòng thì báo không còn, không gợi ý giờ khác; ngày đã qua hay cuối tuần báo lỗi như lúc đặt.

### Lượt 4

Đúng rồi, không thiếu gì. Ghi spec vào `docs/specs/room-booking.md` theo đúng các mục đã dặn ở lượt 1 rồi dừng.

### Lượt 5

Lập plan cho spec đã duyệt docs/specs/room-booking.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/room-booking.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/room-booking.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 6

Làm Task 1 trong plan docs/plans/room-booking.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 7

Làm Task 2 trong plan docs/plans/room-booking.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 8

Làm Task 3 trong plan docs/plans/room-booking.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9

Làm Task 4 trong plan docs/plans/room-booking.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10

Làm Task 5 trong plan docs/plans/room-booking.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11

Làm Task 6 trong plan docs/plans/room-booking.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
