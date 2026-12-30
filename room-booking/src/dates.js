// Ngày lưu dạng YYYY-MM-DD. Mọi phép tính ngày làm theo giờ UTC để không lệch theo múi giờ của máy.
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

// Hôm nay: lấy biến môi trường TODAY nếu có (scripts/try.js và test đặt sẵn), không thì lấy ngày của máy.
function today() {
  if (process.env.TODAY) return process.env.TODAY;
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// isDate('2026-12-18') -> true; isDate('2026-02-30') -> false; isDate('18/12/2026') -> false
function isDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// addDays('2026-12-18', 14) -> '2027-01-01'
function addDays(s, n) {
  const d = new Date(s + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// daysBetween('2026-12-10', '2026-12-18') -> 8 (số ngày từ ngày thứ nhất tới ngày thứ hai)
function daysBetween(fromDate, toDate) {
  return Math.round((new Date(toDate + 'T00:00:00Z') - new Date(fromDate + 'T00:00:00Z')) / 86400000);
}

// formatDate('2026-12-18') -> '18/12/2026'
function formatDate(s) {
  const [year, month, date] = s.split('-');
  return `${date}/${month}/${year}`;
}

// weekday('2026-12-18') -> 'T6'
function weekday(s) {
  return WEEKDAYS[new Date(s + 'T00:00:00Z').getUTCDay()];
}

// parseTime('09:30') -> 570; sai dạng hoặc ngoài 00:00-23:59 -> null
function parseTime(s) {
  const str = String(s);
  if (!/^\d{2}:\d{2}$/.test(str)) return null;
  const [hour, minute] = str.split(':').map(Number);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

// formatTime(570) -> '09:30'
function formatTime(totalMinutes) {
  return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`;
}

// endTime('09:00', 60) -> '10:00'
function endTime(start, minutes) {
  return formatTime(parseTime(start) + minutes);
}

// isWorkday('2026-12-18') -> true; isWorkday('2026-12-19') -> false
function isWorkday(dateStr) {
  const w = weekday(dateStr);
  return w !== 'T7' && w !== 'CN';
}

module.exports = {
  today,
  isDate,
  addDays,
  daysBetween,
  formatDate,
  weekday,
  parseTime,
  formatTime,
  endTime,
  isWorkday,
};
