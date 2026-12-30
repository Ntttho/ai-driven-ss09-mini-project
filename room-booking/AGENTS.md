# AGENTS.md — Đặt lịch phòng họp tầng 3

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử ứng dụng trên bản sao dữ liệu (`TODAY=2026-12-18`, không đổi `data/`): `node scripts/try.js rooms`
- Chạy thử nhiều lệnh liên tiếp trên cùng bản sao: `node scripts/try.js schedule 2026-12-21`
- Chạy thử lệnh tra phòng trống theo buổi: `node scripts/try.js free 2026-12-21 sang`
- Chạy ứng dụng trực tiếp: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và mảng `USAGE`
- `src/dates.js`: tiện ích ngày giờ UTC (`today`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`)
- `src/store.js`: đọc/ghi JSON qua `readData(name)`, `writeData(name, data)` theo `APP_DATA`
- `data/rooms.json` và `data/bookings.json`: dữ liệu phòng và lịch đặt thật của tầng 3
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`rooms`, `schedule`, `book`, `cancel`)
- `scripts/try.js`: script chạy thử trên bản sao tạm của `data/`
- `test/contract.test.js`: bộ test hợp đồng 20 ca

## Quy ước code
- Dùng Node 18+ thuần, CommonJS (`require` / `module.exports`), không cài thêm gói npm.
- Đọc và ghi dữ liệu chỉ qua `readData`, `writeData` trong `src/store.js` (tôn trọng biến `APP_DATA`).
- Lấy ngày hiện tại chỉ qua `today()` trong `src/dates.js` (tôn trọng biến `TODAY`).
- Thành công in qua `console.log` với mã thoát 0; lỗi do người dùng in đúng 1 dòng qua `console.error` với mã thoát 1, không in ra `console.log` và không làm đổi dữ liệu.
- Câu in ra, câu lỗi, định dạng ngày `dd/mm/yyyy` và thứ tự kiểm lỗi phải khớp từng chữ với `docs/contract.md`.
- Mã phòng, mã đặt nhập vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu; câu lỗi "Không có ..." giữ nguyên chữ người dùng gõ (đã trim).

## Không được làm
- Không sửa tay dữ liệu thật trong `data/`; mọi thử nghiệm lệnh ghi phải chạy qua `scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` và `package.json`.
- Không cài gói npm (`npm install`) hay thêm thư mục `node_modules/`.
- Không tự chạy `git commit` trong các lượt làm task; dừng lại để người làm kiểm tra diff và tự commit.
