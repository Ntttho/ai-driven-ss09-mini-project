// Đặt lịch phòng họp tầng 3. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, isDate, daysBetween, formatDate, parseTime, formatTime, endTime, isWorkday } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js rooms                                                           danh sách phòng',
  '  node src/app.js schedule [YYYY-MM-DD]                                           lịch đặt của một ngày',
  '  node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>   đặt phòng',
  '  node src/app.js cancel <mã đặt>                                                 hủy một lịch đặt',
  '  node src/app.js free <ngày> <buổi> [số người]                                   xem phòng trống theo buổi',
];

function cmdRooms() {
  const rooms = readData('rooms');
  const lines = rooms.map(r => `${r.code} | ${r.name} | ${r.seats} chỗ`);
  return { code: 0, lines };
}

function cmdSchedule(args) {
  const date = args[0] !== undefined ? String(args[0]).trim() : today();
  if (!isDate(date)) return { code: 1, errors: [`Ngày không hợp lệ: ${date}`] };
  const rooms = readData('rooms');
  const roomByCode = Object.fromEntries(rooms.map(r => [r.code, r]));
  const bookings = readData('bookings')
    .filter(b => b.date === date)
    .sort((a, b) => a.start.localeCompare(b.start) || a.room.localeCompare(b.room));
  if (!bookings.length) {
    return { code: 0, lines: [`Ngày ${formatDate(date)} không có lịch đặt`] };
  }
  const lines = bookings.map(b => {
    const room = roomByCode[b.room];
    const roomName = room ? room.name : '';
    return `${b.code} | ${b.room} ${roomName} | ${b.start}-${endTime(b.start, b.minutes)} | ${b.booked_by} | ${b.people} người`;
  });
  return { code: 0, lines };
}

function nextBookingCode(bookings) {
  let max = 0;
  for (const b of bookings) {
    const m = String(b.code).match(/^D(\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return 'D' + String(max + 1).padStart(3, '0');
}

function validateBookInput(args, rooms) {
  const usage = 'Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>';
  if (args.length < 6) return { error: usage };
  const bookedBy = args.slice(5).join(' ').trim();
  if (!bookedBy) return { error: usage };

  const rawRoom = String(args[0]).trim();
  const room = rooms.find(r => r.code === rawRoom.toUpperCase());
  if (!room) return { error: `Không có phòng ${rawRoom}` };

  const date = String(args[1]).trim();
  if (!isDate(date)) return { error: `Ngày không hợp lệ: ${date}` };

  const start = String(args[2]).trim();
  const startMin = parseTime(start);
  if (startMin === null || startMin % 30 !== 0) {
    return { error: `Giờ không hợp lệ: ${start} (cần HH:MM, phút 00 hoặc 30)` };
  }

  const rawMinutes = String(args[3]).trim();
  const minutes = /^\d+$/.test(rawMinutes) ? Number(rawMinutes) : NaN;
  if (Number.isNaN(minutes) || minutes < 30 || minutes > 240 || minutes % 30 !== 0) {
    return { error: `Số phút không hợp lệ: ${rawMinutes} (bội của 30, từ 30 đến 240)` };
  }

  const rawPeople = String(args[4]).trim();
  const people = /^\d+$/.test(rawPeople) ? Number(rawPeople) : NaN;
  if (Number.isNaN(people) || people < 1) {
    return { error: `Số người không hợp lệ: ${rawPeople}` };
  }

  return { room, date, start, startMin, minutes, people, bookedBy };
}

function validateBookRules(parsed, bookings) {
  const { room, date, startMin, minutes, people } = parsed;
  if (daysBetween(today(), date) < 0) {
    return `Không đặt được ngày đã qua: ${formatDate(date)}`;
  }
  if (!isWorkday(date)) {
    return 'Phòng chỉ mở thứ Hai đến thứ Sáu';
  }
  const endMin = startMin + minutes;
  if (startMin < 8 * 60 || endMin > 18 * 60) {
    return 'Ngoài giờ mở cửa 08:00-18:00';
  }
  if (people > room.seats) {
    return `Phòng ${room.code} ${room.name} chỉ có ${room.seats} chỗ`;
  }
  const conflicts = bookings
    .filter(b => {
      if (b.room !== room.code || b.date !== date) return false;
      const bStart = parseTime(b.start);
      const bEnd = bStart + b.minutes;
      return startMin < bEnd && bStart < endMin;
    })
    .sort((a, b) => a.start.localeCompare(b.start));
  if (conflicts.length) {
    const first = conflicts[0];
    return `Trùng lịch ${first.code} (${first.start}-${endTime(first.start, first.minutes)}) của ${first.booked_by}`;
  }
  return null;
}

function cmdBook(args) {
  const rooms = readData('rooms');
  const parsed = validateBookInput(args, rooms);
  if (parsed.error) return { code: 1, errors: [parsed.error] };

  const bookings = readData('bookings');
  const ruleError = validateBookRules(parsed, bookings);
  if (ruleError) return { code: 1, errors: [ruleError] };

  const code = nextBookingCode(bookings);
  const { room, date, start, minutes, people, bookedBy } = parsed;
  bookings.push({ code, room: room.code, date, start, minutes, people, booked_by: bookedBy });
  writeData('bookings', bookings);
  const line = `Đã đặt ${code}: ${room.code} ${room.name}, ${formatDate(date)} ${start}-${endTime(start, minutes)}, ${people} người`;
  return { code: 0, lines: [line] };
}

function cmdCancel(args) {
  const rawCode = args.length >= 1 ? String(args[0]).trim() : '';
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js cancel <mã đặt>'] };
  }
  const bookings = readData('bookings');
  const idx = bookings.findIndex(b => b.code === rawCode.toUpperCase());
  if (idx === -1) {
    return { code: 1, errors: [`Không có lịch đặt ${rawCode}`] };
  }
  const booking = bookings[idx];
  if (daysBetween(today(), booking.date) < 0) {
    return { code: 1, errors: [`Không hủy được lịch đã qua: ${booking.code}`] };
  }
  bookings.splice(idx, 1);
  writeData('bookings', bookings);
  return { code: 0, lines: [`Đã hủy ${booking.code}`] };
}

const SESSIONS = {
  sang: { start: 8 * 60, end: 12 * 60, label: 'sáng' },
  chieu: { start: 13 * 60, end: 18 * 60, label: 'chiều' },
};

function freeSlotsInWindow(roomBookings, winStart, winEnd) {
  const busy = roomBookings
    .map(b => {
      const s = parseTime(b.start);
      return [Math.max(winStart, s), Math.min(winEnd, s + b.minutes)];
    })
    .filter(([s, e]) => s < e)
    .sort((a, b) => a[0] - b[0]);

  const slots = [];
  let cursor = winStart;
  for (const [s, e] of busy) {
    if (s > cursor) slots.push(`${formatTime(cursor)}-${formatTime(s)}`);
    if (e > cursor) cursor = e;
  }
  if (cursor < winEnd) slots.push(`${formatTime(cursor)}-${formatTime(winEnd)}`);
  return slots;
}

function cmdFree(args) {
  if (args.length < 2 || args.length > 3) {
    return { code: 1, errors: ['Cách dùng: node src/app.js free <ngày> <buổi> [số người]'] };
  }
  const date = String(args[0]).trim();
  if (!isDate(date)) return { code: 1, errors: [`Ngày không hợp lệ: ${date}`] };

  const rawSession = String(args[1]).trim();
  const session = SESSIONS[rawSession.toLowerCase()];
  if (!session) {
    return { code: 1, errors: [`Buổi không hợp lệ: ${rawSession} (chỉ nhận sang hoặc chieu)`] };
  }

  let minPeople = 1;
  if (args.length === 3) {
    const rawPeople = String(args[2]).trim();
    if (!/^\d+$/.test(rawPeople) || Number(rawPeople) < 1) {
      return { code: 1, errors: [`Số người không hợp lệ: ${rawPeople}`] };
    }
    minPeople = Number(rawPeople);
  }

  if (daysBetween(today(), date) < 0) {
    return { code: 1, errors: [`Không tra được ngày đã qua: ${formatDate(date)}`] };
  }
  if (!isWorkday(date)) {
    return { code: 1, errors: ['Phòng chỉ mở thứ Hai đến thứ Sáu'] };
  }

  const rooms = readData('rooms').filter(r => r.seats >= minPeople);
  const dayBookings = readData('bookings').filter(b => b.date === date);
  const lines = [];
  for (const room of rooms) {
    const roomBookings = dayBookings.filter(b => b.room === room.code);
    const slots = freeSlotsInWindow(roomBookings, session.start, session.end);
    if (slots.length) {
      lines.push(`${room.code} ${room.name} (${room.seats} chỗ) | ${slots.join(', ')}`);
    }
  }
  if (!lines.length) {
    return { code: 0, lines: [`Không có phòng trống buổi ${session.label} ${formatDate(date)}`] };
  }
  return { code: 0, lines };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['schedule', '2026-12-21'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const cmd = params[0];
  if (cmd === 'rooms') return cmdRooms();
  if (cmd === 'schedule') return cmdSchedule(params.slice(1));
  if (cmd === 'book') return cmdBook(params.slice(1));
  if (cmd === 'cancel') return cmdCancel(params.slice(1));
  if (cmd === 'free') return cmdFree(params.slice(1));
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
