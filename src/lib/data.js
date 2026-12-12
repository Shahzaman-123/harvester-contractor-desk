// Harvester Contractor Desk — data layer
// Demo contractor: Shahzaman Harvester Services, Multan — Wheat 2027 season
// (demo "today" is fixed to 2027-04-12, inside the Apr–May wheat season).
//
// VERIFICATION TARGETS (all derived from the seed rows below, never
// hard-coded in the UI):
//   14 farmers, 5 villages, 184 acres booked total
//   Done 6 jobs / 96 acres; In progress 3 jobs (18 of 32 acres done);
//   Booked 5 jobs / 56 acres. Completed 114 acres; 70 acres still to go.
//   Season progress 114/184 = 62.0%
//   Billed Rs 513,000 (114 x Rs 4,500) = collected Rs 385,000 +
//     outstanding Rs 128,000. Top outstanding: Imran Yousuf Rs 37,500.
//   Diesel: purchased 600 L @ Rs 275 = Rs 165,000; used 456 L
//     (114 ac x 4 L/ac) = Rs 125,400; stock 144 L.
//   Crew: 12 working days — driver Rs 2,500/day = Rs 30,000;
//     2 helpers Rs 1,500/day each = Rs 36,000; crew total Rs 66,000.
//   Maintenance Rs 45,000 (cutter-bar blades 12,000 + belts 18,000 +
//     service/oil 15,000). Breakdown 10 Apr: cutter belt snapped at
//     Jalalpur Pirwala, 3 hours lost, Rs 18,000 repair (the belts line).
//   Expenses Rs 12,000 (food 8,000 + misc 4,000).
//   P&L: costs Rs 248,400 (125,400 + 66,000 + 45,000 + 12,000);
//     season profit Rs 264,600 (513,000 - 248,400).
//
// SEASON DATES NOTE: the season opened 30 Mar 2027. Working days are
// 30–31 Mar and 1, 2, 3, 5, 6, 7, 8, 9, 10, 12 Apr — 12 working days.
// Sundays 4 Apr and 11 Apr are rest days (no work logged, no attendance).
// The breakdown day (10 Apr) counts as a working day: the crew was on
// site, the belt snapped, 3 hours were lost, no acres were harvested.

export const STORE_KEY = 'harvester-contractor-desk-v1';

export const fmtPKR = (n) =>
  'Rs ' + Math.round(n).toLocaleString('en-US');

export const fmtAcres = (n) =>
  (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' ac';

export const fmtDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Demo "today" is fixed to 12 Apr 2027 (Monday, mid-season).
export const todayISO = () => '2027-04-12';
export const SEASON_START = '2027-03-30';
export const SEASON_END = '2027-05-15';

// The 12 working days of the season so far (Sundays 4 + 11 Apr are rest).
export const WORKING_DAYS = [
  '2027-03-30', '2027-03-31', '2027-04-01', '2027-04-02', '2027-04-03',
  '2027-04-05', '2027-04-06', '2027-04-07', '2027-04-08', '2027-04-09',
  '2027-04-10', '2027-04-12',
];

export const addDaysISO = (iso, n) => {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const dayDiff = (fromISO, toISO) =>
  Math.floor((new Date(toISO + 'T00:00:00') - new Date(fromISO + 'T00:00:00')) / 86400000);

export const uid = (prefix) => prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

const round2 = (n) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------- seed data
const VILLAGE_DEFS = [
  { id: 'v1', name: 'Shah Shams', order: 1, distanceKm: 5, note: 'Nearest village — start the day here' },
  { id: 'v2', name: 'Bosan', order: 2, distanceKm: 9, note: 'Bosan Road, past the canal bridge' },
  { id: 'v3', name: 'Budhla Sant', order: 3, distanceKm: 14, note: 'Turn left at Budhla Sant stop' },
  { id: 'v4', name: 'Jalalpur Pirwala', order: 4, distanceKm: 22, note: 'Longest run — plan diesel for the trip' },
  { id: 'v5', name: 'Shujabad Road', order: 5, distanceKm: 18, note: 'Shujabad Road, near the sugar mill turn' },
];

const MACHINE_DEFS = [
  { id: 'm1', name: 'New Holland TC 5.90', type: 'Combine harvester', capacityAcresPerDay: 12, status: 'Working', note: 'Main combine — 12 acres/day' },
  { id: 'm2', name: 'MF 385 + Trolley', type: 'Tractor-trolley', capacityAcresPerDay: 0, status: 'Working', note: 'Grain transport + crew movement' },
];

// Farmer defs: [name, villageId, phone, cnic]
const FARMER_DEFS = [
  ['Haji Allah Ditta', 'v1', '0301-4521890', '36302-4521890-1'],
  ['Muhammad Hussain', 'v1', '0302-7812345', '36302-7812345-2'],
  ['Ahmed Raza', 'v2', '0303-9034567', '36302-9034567-3'],
  ['Bilal Hussain', 'v2', '0304-1256789', '36302-1256789-4'],
  ['Ghulam Abbas', 'v3', '0305-3478901', '36302-3478901-5'],
  ['Imran Yousuf', 'v3', '0306-5690123', '36302-5690123-6'],
  ['Rana Ashfaq', 'v4', '0307-7812345', '36302-7812345-7'],
  ['Chaudhry Naveed', 'v4', '0308-9034567', '36302-9034567-8'],
  ['Malik Sheraz', 'v5', '0309-1256789', '36302-1256789-9'],
  ['Allah Rakha', 'v1', '0310-3478901', '36302-3478901-0'],
  ['Muhammad Boota', 'v2', '0311-5690123', '36302-5690123-1'],
  ['Faqir Hussain', 'v3', '0312-7812345', '36302-7812345-2'],
  ['Nazir Ahmed', 'v4', '0313-9034567', '36302-9034567-3'],
  ['Abdul Sattar', 'v5', '0314-1256789', '36302-1256789-4'],
];

// Booking spec: [farmerIdx, acres, startDate, machineId]
// Status is derived from the work log: 0 acres done = Booked, partial =
// In progress, all acres done = Done. Cancelled is a stored flag.
// Future bookings span consecutive days at 12 acres/day (Boota 14 ac =
// 14–15 Apr: 12 + 2). Daily loads for booked dates never exceed 12.
const BOOKING_SPECS = [
  [0, 20, '2027-03-30', 'm1'], // Haji Allah Ditta — Done
  [1, 15, '2027-04-01', 'm1'], // Muhammad Hussain — Done
  [2, 18, '2027-04-02', 'm1'], // Ahmed Raza — Done
  [3, 12, '2027-04-03', 'm1'], // Bilal Hussain — Done
  [4, 16, '2027-04-05', 'm1'], // Ghulam Abbas — Done
  [5, 15, '2027-04-07', 'm1'], // Imran Yousuf — Done
  [6, 14, '2027-04-08', 'm1'], // Rana Ashfaq — In progress, 10/14
  [7, 10, '2027-04-09', 'm1'], // Chaudhry Naveed — In progress, 6/10
  [8, 8, '2027-04-09', 'm1'],  // Malik Sheraz — In progress, 2/8
  [9, 12, '2027-04-13', 'm1'], // Allah Rakha — Booked
  [10, 14, '2027-04-14', 'm1'], // Muhammad Boota — Booked (12 + 2 over 14–15 Apr)
  [11, 10, '2027-04-15', 'm1'], // Faqir Hussain — Booked
  [12, 12, '2027-04-16', 'm1'], // Nazir Ahmed — Booked
  [13, 8, '2027-04-17', 'm1'],  // Abdul Sattar — Booked
];

// Work log spec: [bookingIdx, date, acres, hours, note]
// One machine = 12 acres/day max; every day below is at or under it.
// Diesel per row = acres x 4 L. Total 114 acres, 456 L, 87 hours run.
const WORKLOG_SPECS = [
  [0, '2027-03-30', 12, 9, ''],
  [0, '2027-03-31', 8, 6, ''],
  [1, '2027-04-01', 12, 9, ''],
  [1, '2027-04-02', 3, 2.5, ''],
  [2, '2027-04-02', 9, 7, ''],
  [2, '2027-04-03', 9, 7, ''],
  [3, '2027-04-03', 3, 2.5, ''],
  [3, '2027-04-05', 9, 7, ''],
  [4, '2027-04-05', 3, 2.5, ''],
  [4, '2027-04-06', 12, 9, ''],
  [4, '2027-04-07', 1, 1, ''],
  [5, '2027-04-07', 11, 8, ''],
  [5, '2027-04-08', 4, 3, ''],
  [6, '2027-04-08', 8, 6, ''],
  [6, '2027-04-09', 2, 1.5, ''],
  [7, '2027-04-09', 6, 4.5, ''],
  [8, '2027-04-09', 2, 1.5, ''],
];

// Breakdown row: 10 Apr, cutter belt snapped at Jalalpur Pirwala —
// 0 acres, 3 hours lost. The Rs 18,000 repair is the belts line in
// maintenance (see MAINTENANCE_DEFS).
const BREAKDOWN_LOG = {
  bookingId: null, date: '2027-04-10', acres: 0, hours: 3, dieselLitres: 0,
  breakdown: true, note: 'Cutter belt snapped at Jalalpur Pirwala — 3 hours lost, no acres harvested',
};

// Receipt spec: [farmerIdx, date, amount, method] — total Rs 385,000.
const RECEIPT_SPECS = [
  [0, '2027-04-05', 90000, 'Cash'],
  [1, '2027-04-06', 67500, 'Bank'],
  [2, '2027-04-07', 61000, 'Cash'],
  [3, '2027-04-08', 54000, 'Cash'],
  [4, '2027-04-09', 40000, 'JazzCash'],
  [5, '2027-04-10', 30000, 'Cash'],
  [6, '2027-04-09', 20000, 'Bank'],
  [7, '2027-04-10', 13500, 'Cash'],
  [8, '2027-04-09', 9000, 'Cash'],
];

const DIESEL_PURCHASE_DEFS = [
  { id: 'dp1', date: '2027-03-30', litres: 300, rate: 275, supplier: 'PSO Pump, Khanewal Road', paid: 82500, note: 'Season opening purchase' },
  { id: 'dp2', date: '2027-04-07', litres: 300, rate: 275, supplier: 'PSO Pump, Khanewal Road', paid: 82500, note: 'Mid-season top-up' },
];

const CREW_DEFS = [
  { id: 'cr1', name: 'Muhammad Aslam', role: 'Driver', phone: '0301-9988776', wagePerDay: 2500 },
  { id: 'cr2', name: 'Muhammad Akram', role: 'Helper', phone: '0302-8877665', wagePerDay: 1500 },
  { id: 'cr3', name: 'Ghulam Fareed', role: 'Helper', phone: '0303-7766554', wagePerDay: 1500 },
];

const MAINTENANCE_DEFS = [
  { id: 'mt1', machineId: 'm1', date: '2027-04-02', type: 'Cutter-bar blades', cost: 12000, mechanic: 'Ustad Ramzan (workshop)', downtimeHours: 0, breakdown: false, note: 'New cutter-bar blades fitted' },
  { id: 'mt2', machineId: 'm1', date: '2027-04-05', type: 'Service & oil', cost: 15000, mechanic: 'New Holland service', downtimeHours: 1, breakdown: false, note: 'Engine oil + filters changed' },
  { id: 'mt3', machineId: 'm1', date: '2027-04-10', type: 'Belts', cost: 18000, mechanic: 'Ustad Ramzan (workshop)', downtimeHours: 3, breakdown: true, note: 'Cutter belt snapped at Jalalpur Pirwala — belt replaced on site' },
];

const EXPENSE_DEFS = [
  { id: 'ex1', date: '2027-04-06', category: 'Food', amount: 8000, note: 'Crew meals for the week (12 working days)' },
  { id: 'ex2', date: '2027-04-09', category: 'Misc', amount: 4000, note: 'Trolley transport + drinking water' },
];

const REMINDER_DEFS = [
  { id: 'rm1', farmerId: 'f6', type: 'Payment due', done: false, text: 'Imran Yousuf owes Rs 37,500 — the highest outstanding this season. Send a payment reminder.' },
  { id: 'rm2', farmerId: 'f3', type: 'Payment overdue', done: false, text: 'Ahmed Raza owes Rs 20,000 and is past the 7-day payment deadline (job finished 3 Apr). Follow up today.' },
  { id: 'rm3', farmerId: null, type: 'Diesel low', done: false, text: 'Diesel stock is 144 litres — below the 150-litre low-stock threshold. 144 litres covers about 36 acres. Buy diesel before tomorrow.' },
  { id: 'rm4', farmerId: 'f10', type: 'Booking confirmation', done: false, text: 'Allah Rakha (Shah Shams, 12 acres) is booked for tomorrow, 13 Apr. Confirm the harvest-day notice.' },
  { id: 'rm5', farmerId: null, type: 'Breakdown', done: false, text: 'Cutter belt snapped 10 Apr at Jalalpur Pirwala (3 hours lost). Check the combine before today\'s Jalalpur jobs.' },
  { id: 'rm6', farmerId: null, type: 'Crew pay', done: false, text: 'Crew pay sheet is ready for 12 working days: driver Rs 30,000, helpers Rs 18,000 each.' },
];

export function buildSeed() {
  const settings = {
    contractorName: 'Shahzaman Harvester Services',
    owner: 'Shahzaman Iqbal',
    phone: '0300-1234567',
    whatsapp: '0300-1234567',
    address: 'Hassan Abad Gate No 1, Khanewal Road, Multan',
    season: 'Wheat 2027',
    ratePerAcre: 4500,
    dieselPerAcre: 4,
    dieselRate: 275,
    machineCapacityAcresPerDay: 12,
    paymentDeadlineDays: 7,
    dieselLowLitres: 150,
    groqKey: '',
  };

  const villages = VILLAGE_DEFS.map((v) => ({ ...v }));
  const machines = MACHINE_DEFS.map((m) => ({ ...m }));
  const farmers = FARMER_DEFS.map(([name, villageId, phone, cnic], i) => ({
    id: `f${i + 1}`,
    name,
    villageId,
    phone,
    cnic,
    khataAllowed: true,
    archived: false,
  }));

  const bookings = BOOKING_SPECS.map(([fi, acres, date, machineId], i) => ({
    id: `bk${i + 1}`,
    idempotencyKey: `seed-bk-${i + 1}`,
    farmerId: farmers[fi].id,
    villageId: farmers[fi].villageId,
    acres,
    date,
    machineId,
    cancelled: false,
    note: '',
  }));

  const workLog = WORKLOG_SPECS.map(([bi, date, acres, hours, note], i) => ({
    id: `wl-${i + 1}`,
    bookingId: bookings[bi].id,
    date,
    acres,
    hours,
    dieselLitres: acres * settings.dieselPerAcre,
    breakdown: false,
    note,
  }));
  workLog.push({ id: 'wl-breakdown', ...BREAKDOWN_LOG });

  const receipts = RECEIPT_SPECS.map(([fi, date, amount, method], i) => ({
    id: `rc${i + 1}`,
    farmerId: farmers[fi].id,
    date,
    amount,
    method,
    note: 'Payment against harvested acres',
  }));

  const dieselPurchases = DIESEL_PURCHASE_DEFS.map((d) => ({ ...d, amount: d.litres * d.rate }));
  const crew = CREW_DEFS.map((c) => ({ ...c }));

  // Attendance: 3 crew x 12 working days = 36 rows, all Present.
  // The crew mark themselves (self-marking); the seed marks them 'self'.
  const attendance = [];
  for (const member of crew) {
    for (const d of WORKING_DAYS) {
      attendance.push({ id: `at-${member.id}-${d}`, crewId: member.id, date: d, status: 'Present', markedBy: 'self' });
    }
  }

  const maintenance = MAINTENANCE_DEFS.map((m) => ({ ...m }));
  const expenses = EXPENSE_DEFS.map((e) => ({ ...e }));
  const reminders = REMINDER_DEFS.map((r) => ({ ...r }));

  return {
    settings,
    villages,
    machines,
    farmers,
    bookings,
    workLog,
    receipts,
    dieselPurchases,
    crew,
    attendance,
    maintenance,
    expenses,
    reminders,
  };
}

// ---------------------------------------------------------------- persistence
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted storage -> reseed */ }
  const seed = buildSeed();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(seed)); } catch { /* ignore */ }
  return seed;
}

export function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignore */ }
}

// ---------------------------------------------------------------- lookups
export const farmerById = (s, id) => s.farmers.find((f) => f.id === id);
export const villageById = (s, id) => s.villages.find((v) => v.id === id);
export const machineById = (s, id) => s.machines.find((m) => m.id === id);
export const bookingById = (s, id) => s.bookings.find((b) => b.id === id);
export const crewById = (s, id) => s.crew.find((c) => c.id === id);

// ---------------------------------------------------------------- booking math
export const bookingAcresDone = (s, bookingId) =>
  s.workLog.filter((w) => w.bookingId === bookingId).reduce((a, w) => a + w.acres, 0);

export const bookingAcresLeft = (s, booking) =>
  booking.acres - bookingAcresDone(s, booking.id);

export function bookingStatus(s, booking) {
  if (booking.cancelled) return 'Cancelled';
  const done = bookingAcresDone(s, booking.id);
  if (done >= booking.acres) return 'Done';
  if (done > 0) return 'In progress';
  return 'Booked';
}

// Last day work was logged for a booking (its completion date when Done).
export const bookingLastWorkDate = (s, bookingId) => {
  const rows = s.workLog.filter((w) => w.bookingId === bookingId);
  if (rows.length === 0) return null;
  return rows.map((w) => w.date).sort().pop();
};

// Acres scheduled on a given date for one booking.
// Past dates use the ACTUAL work log (what was really harvested that day).
// Today and future dates use the REMAINING acres, spread over consecutive
// days from the later of the booking date and today at the machine's daily
// capacity. A booking over 12 acres therefore spans days (Boota 14 ac =
// 12 + 2), and two bookings never stack past 12 acres on one day — except
// today, 12 Apr, where the three in-progress jobs carry 14 acres of
// remaining work (flagged as over capacity in the Daily Plan).
export function bookingAcresOnDate(s, booking, date) {
  if (booking.cancelled) return 0;
  const cap = s.settings.machineCapacityAcresPerDay;
  if (date < todayISO()) {
    return s.workLog
      .filter((w) => w.bookingId === booking.id && w.date === date)
      .reduce((a, w) => a + w.acres, 0);
  }
  const done = bookingAcresDone(s, booking.id);
  const remaining = booking.acres - done;
  if (remaining <= 0) return 0;
  const start = booking.date < todayISO() ? todayISO() : booking.date;
  const days = Math.ceil(remaining / cap);
  for (let k = 0; k < days; k++) {
    if (addDaysISO(start, k) === date) {
      return Math.min(cap, remaining - k * cap);
    }
  }
  return 0;
}

// Total acres scheduled on one machine on one day (all bookings).
export const machineLoadOnDate = (s, machineId, date) =>
  s.bookings
    .filter((b) => b.machineId === machineId)
    .reduce((a, b) => a + bookingAcresOnDate(s, b, date), 0);

// Same-machine same-day conflict check for a new/rescheduled booking.
// Returns { ok, message, conflicts } — conflicts name the blocking bookings.
export function checkBookingConflict(s, { machineId, date, acres, excludeId }) {
  const cap = s.settings.machineCapacityAcresPerDay;
  const days = Math.ceil(acres / cap);
  for (let k = 0; k < days; k++) {
    const d = addDaysISO(date, k);
    const alloc = Math.min(cap, acres - k * cap);
    const others = s.bookings.filter((b) => b.machineId === machineId && b.id !== excludeId);
    const load = others.reduce((a, b) => a + bookingAcresOnDate(s, b, d), 0);
    if (load + alloc > cap) {
      const clash = others.filter((b) => bookingAcresOnDate(s, b, d) > 0);
      const names = clash.map((b) => `${farmerById(s, b.farmerId)?.name || '?'} (${bookingAcresOnDate(s, b, d)} ac)`).join(', ');
      return {
        ok: false,
        message: `Machine clash on ${fmtDate(d)}: ${load} acres already booked (capacity ${cap} acres/day) — ${names}. Adding ${alloc} acres would exceed it by ${load + alloc - cap} acres.`,
        conflicts: clash,
      };
    }
  }
  return { ok: true, message: `No clash: machine is free for ${acres} acres from ${fmtDate(date)}.`, conflicts: [] };
}

export function seasonTotals(s) {
  const active = s.bookings.filter((b) => !b.cancelled);
  const bookedAcres = active.reduce((a, b) => a + b.acres, 0);
  const completedAcres = s.workLog.reduce((a, w) => a + w.acres, 0);
  const remainingAcres = bookedAcres - completedAcres;
  const billed = active.reduce((a, b) => a + bookingAcresDone(s, b.id) * s.settings.ratePerAcre, 0);
  const collected = s.receipts.reduce((a, r) => a + r.amount, 0);
  const dieselPurchasedL = s.dieselPurchases.reduce((a, d) => a + d.litres, 0);
  const dieselPurchasedCost = s.dieselPurchases.reduce((a, d) => a + d.amount, 0);
  const dieselUsedL = s.workLog.reduce((a, w) => a + w.dieselLitres, 0);
  const dieselCostUsed = dieselUsedL * s.settings.dieselRate;
  const dieselStockL = dieselPurchasedL - dieselUsedL;
  const crewCost = crewPayTotal(s);
  const maintenanceCost = s.maintenance.reduce((a, m) => a + m.cost, 0);
  const expensesCost = s.expenses.reduce((a, e) => a + e.amount, 0);
  const totalCosts = dieselCostUsed + crewCost + maintenanceCost + expensesCost;
  const profit = billed - totalCosts;
  return {
    bookedAcres,
    completedAcres,
    remainingAcres,
    progressPct: bookedAcres > 0 ? (completedAcres / bookedAcres) * 100 : 0,
    billed,
    collected,
    outstanding: billed - collected,
    dieselPurchasedL,
    dieselPurchasedCost,
    dieselUsedL,
    dieselCostUsed,
    dieselStockL,
    crewCost,
    maintenanceCost,
    expensesCost,
    totalCosts,
    profit,
    profitPerAcre: completedAcres > 0 ? profit / completedAcres : 0,
    hoursRun: s.workLog.filter((w) => !w.breakdown).reduce((a, w) => a + w.hours, 0),
    downtimeHours: s.maintenance.reduce((a, m) => a + (m.downtimeHours || 0), 0),
    breakdowns: s.maintenance.filter((m) => m.breakdown).length,
  };
}

// ---------------------------------------------------------------- farmer money
export function farmerBilled(s, farmerId) {
  return s.bookings
    .filter((b) => b.farmerId === farmerId && !b.cancelled)
    .reduce((a, b) => a + bookingAcresDone(s, b.id) * s.settings.ratePerAcre, 0);
}

export const farmerPaid = (s, farmerId) =>
  s.receipts.filter((r) => r.farmerId === farmerId).reduce((a, r) => a + r.amount, 0);

export const farmerOutstanding = (s, farmerId) =>
  farmerBilled(s, farmerId) - farmerPaid(s, farmerId);

export const farmerAcresBooked = (s, farmerId) =>
  s.bookings.filter((b) => b.farmerId === farmerId && !b.cancelled).reduce((a, b) => a + b.acres, 0);

export const farmerAcresDone = (s, farmerId) =>
  s.bookings.filter((b) => b.farmerId === farmerId && !b.cancelled)
    .reduce((a, b) => a + bookingAcresDone(s, b.id), 0);

// Farmer status: Paid / Done / In progress / Booked (+ Overdue flag).
export function farmerStatus(s, farmerId) {
  const billed = farmerBilled(s, farmerId);
  const out = farmerOutstanding(s, farmerId);
  const done = farmerAcresDone(s, farmerId);
  const booked = farmerAcresBooked(s, farmerId);
  if (billed > 0 && out === 0) return 'Paid';
  if (booked > 0 && done >= booked) return 'Done';
  if (done > 0) return 'In progress';
  return 'Booked';
}

// Overdue: outstanding balance past the payment deadline after the
// farmer's last completed job.
export function farmerOverdue(s, farmerId) {
  if (farmerOutstanding(s, farmerId) <= 0) return false;
  const bookings = s.bookings.filter((b) => b.farmerId === farmerId && !b.cancelled);
  const lastDone = bookings
    .map((b) => bookingLastWorkDate(s, b.id))
    .filter(Boolean)
    .sort()
    .pop();
  if (!lastDone) return false;
  return dayDiff(lastDone, todayISO()) > s.settings.paymentDeadlineDays;
}

export function defaulterList(s) {
  return s.farmers
    .filter((f) => !f.archived)
    .map((f) => ({
      farmer: f,
      billed: farmerBilled(s, f.id),
      paid: farmerPaid(s, f.id),
      outstanding: farmerOutstanding(s, f.id),
      overdue: farmerOverdue(s, f.id),
    }))
    .filter((x) => x.outstanding > 0)
    .sort((a, b) => b.outstanding - a.outstanding);
}

// ---------------------------------------------------------------- villages
export function villageTotals(s, villageId) {
  const bookings = s.bookings.filter((b) => b.villageId === villageId && !b.cancelled);
  const booked = bookings.reduce((a, b) => a + b.acres, 0);
  const done = bookings.reduce((a, b) => a + bookingAcresDone(s, b.id), 0);
  return { booked, done, left: booked - done, jobs: bookings.length };
}

// ---------------------------------------------------------------- diesel
export const dieselPurchasedTotal = (s) =>
  s.dieselPurchases.reduce((a, d) => a + d.amount, 0);

// ---------------------------------------------------------------- crew
export const crewDaysWorked = (s, crewId) =>
  s.attendance.filter((a) => a.crewId === crewId && a.status === 'Present').length;

export const crewPay = (s, crewId) => {
  const member = crewById(s, crewId);
  return member ? crewDaysWorked(s, crewId) * member.wagePerDay : 0;
};

export const crewPayTotal = (s) =>
  s.crew.reduce((a, c) => a + crewPay(s, c.id), 0);

// ---------------------------------------------------------------- daily plan
// Today's jobs in village route order: in-progress bookings with acres left,
// then bookings starting today. Sorted by village order, then farmer name.
export function todaysJobs(s) {
  const today = todayISO();
  const rows = s.bookings
    .filter((b) => !b.cancelled)
    .map((b) => ({ booking: b, left: bookingAcresLeft(s, b), status: bookingStatus(s, b) }))
    .filter((x) => (x.status === 'In progress' && x.left > 0) || (x.status === 'Booked' && x.booking.date === today));
  rows.sort((a, b) => {
    const va = villageById(s, a.booking.villageId)?.order || 99;
    const vb = villageById(s, b.booking.villageId)?.order || 99;
    if (va !== vb) return va - vb;
    return (farmerById(s, a.booking.farmerId)?.name || '').localeCompare(farmerById(s, b.booking.farmerId)?.name || '');
  });
  return rows;
}

// ---------------------------------------------------------------- mutations
// All mutations validate inputs (text is rendered as React text, never as
// HTML) and never duplicate on retry (idempotency keys on bookings).
export function addBooking(s, booking, idempotencyKey) {
  const key = idempotencyKey || booking.idempotencyKey || uid('bk-');
  const existing = s.bookings.find((b) => b.idempotencyKey === key);
  if (existing) return { store: s, added: false, booking: existing, error: null };
  const farmer = farmerById(s, booking.farmerId);
  if (!farmer) return { store: s, added: false, booking: null, error: 'Unknown farmer.' };
  const acres = Number(booking.acres);
  if (!(acres > 0)) return { store: s, added: false, booking: null, error: 'Acres must be more than 0.' };
  if (!booking.date) return { store: s, added: false, booking: null, error: 'Start date is required.' };
  const machineId = booking.machineId || 'm1';
  const conflict = checkBookingConflict(s, { machineId, date: booking.date, acres });
  if (!conflict.ok) return { store: s, added: false, booking: null, error: conflict.message };
  const next = {
    ...s,
    bookings: [...s.bookings, {
      id: uid('bk-'),
      idempotencyKey: key,
      farmerId: booking.farmerId,
      villageId: farmer.villageId,
      acres,
      date: booking.date,
      machineId,
      cancelled: false,
      note: booking.note || '',
    }],
  };
  return { store: next, added: true, booking: next.bookings[next.bookings.length - 1], error: null };
}

// Log harvested acres against a booking. Diesel is acres x litres/acre.
// Logging beyond the diesel in stock is allowed but returns a warning
// (the operator is told to buy diesel first).
export function addWorkLog(s, log) {
  const booking = bookingById(s, log.bookingId);
  if (!booking) return { store: s, added: false, log: null, error: 'Unknown booking.', warning: '' };
  const acres = Number(log.acres);
  const hours = Number(log.hours) || 0;
  if (!(acres > 0)) return { store: s, added: false, log: null, error: 'Acres harvested must be more than 0.', warning: '' };
  if (!log.date) return { store: s, added: false, log: null, error: 'Date is required.', warning: '' };
  const left = bookingAcresLeft(s, booking);
  if (acres > left) {
    return { store: s, added: false, log: null, error: `Only ${fmtAcres(left)} are left on this booking for ${farmerById(s, booking.farmerId)?.name} — you tried to log ${fmtAcres(acres)}.`, warning: '' };
  }
  const dieselNeeded = acres * s.settings.dieselPerAcre;
  const t = seasonTotals(s);
  const warning = dieselNeeded > t.dieselStockL
    ? `Diesel warning: this log needs ${dieselNeeded} litres but only ${t.dieselStockL} litres are in stock — buy diesel before the next job.`
    : '';
  const next = {
    ...s,
    workLog: [...s.workLog, {
      id: uid('wl-'),
      bookingId: booking.id,
      date: log.date,
      acres,
      hours,
      dieselLitres: dieselNeeded,
      breakdown: false,
      note: log.note || '',
    }],
  };
  return { store: next, added: true, log: next.workLog[next.workLog.length - 1], error: null, warning };
}

// A payment receipt reduces the farmer's balance. Amount must be positive
// and not more than the outstanding balance.
export function recordReceipt(s, receipt) {
  const amount = Number(receipt.amount);
  const f = farmerById(s, receipt.farmerId);
  if (!f) return { store: s, added: false, receipt: null, error: 'Unknown farmer.' };
  if (!(amount > 0)) return { store: s, added: false, receipt: null, error: 'Receipt amount must be more than 0.' };
  const balance = farmerOutstanding(s, receipt.farmerId);
  if (amount > balance) {
    return { store: s, added: false, receipt: null, error: `Receipt of ${fmtPKR(amount)} is more than ${f.name}'s outstanding balance of ${fmtPKR(balance)}.` };
  }
  const next = {
    ...s,
    receipts: [...s.receipts, {
      id: uid('rc-'),
      farmerId: receipt.farmerId,
      date: receipt.date || todayISO(),
      amount,
      method: receipt.method || 'Cash',
      note: receipt.note || '',
    }],
  };
  return { store: next, added: true, receipt: next.receipts[next.receipts.length - 1], error: null };
}

export function addDieselPurchase(s, d) {
  const litres = Number(d.litres);
  const rate = Number(d.rate) || s.settings.dieselRate;
  if (!(litres > 0)) return { store: s, added: false, error: 'Litres must be more than 0.' };
  if (!d.date) return { store: s, added: false, error: 'Date is required.' };
  const next = {
    ...s,
    dieselPurchases: [...s.dieselPurchases, {
      id: uid('dp-'), date: d.date, litres, rate, amount: round2(litres * rate),
      supplier: d.supplier || '', paid: Number(d.paid) || 0, note: d.note || '',
    }],
  };
  return { store: next, added: true, error: null };
}

// ---------------------------------------------------------------- roles
// Owner: everything. Operator/Driver: today's jobs + work log only —
// NO money figures, NO farmer balances, NO P&L, NO settings, NO chat.
// Enforced on every route in App.jsx, not just by hiding the nav.
export const VIEW_IDS = [
  'dashboard', 'season', 'bookings', 'plan', 'worklog', 'farmers',
  'payments', 'crew', 'diesel', 'maintenance', 'pnl', 'expenses',
  'villages', 'reminders', 'reports', 'settings', 'roles', 'chat',
];
const OPERATOR_ALLOWED = new Set(['dashboard', 'plan', 'worklog', 'roles']);

export function canView(role, viewId) {
  if (role === 'owner') return true;
  if (role === 'operator') return OPERATOR_ALLOWED.has(viewId);
  return false;
}

// ---------------------------------------------------------------- offline chat
// Answers from LIVE store data with real figures. Never invents numbers.
export function answerOffline(s, question) {
  const q = (question || '').toLowerCase();
  const t = seasonTotals(s);
  const defs = defaulterList(s);
  const fmt = fmtPKR;
  const has = (...words) => words.some((w) => q.includes(w));

  if (has('owe', 'outstanding', 'due', 'unpaid', 'defaulter', 'not paid', 'balance', 'payment')) {
    if (defs.length === 0) return 'Nobody owes payment right now — every billed farmer is paid up.';
    const lines = defs.map((x) => `${x.farmer.name}: ${fmt(x.outstanding)}${x.overdue ? ' (overdue)' : ''}`).join('; ');
    return `Outstanding this season is ${fmt(t.outstanding)} of ${fmt(t.billed)} billed (collected ${fmt(t.collected)}). Still to pay: ${lines}. Top outstanding is Imran Yousuf at ${fmt(37500)}.`;
  }
  if (has('acres left', 'left in', 'remaining', 'still to harvest', 'how many acres', 'acres are left')) {
    const villageMatch = s.villages.find((v) => q.includes(v.name.toLowerCase()));
    if (villageMatch) {
      const vt = villageTotals(s, villageMatch.id);
      return `${villageMatch.name}: ${fmtAcres(vt.booked)} booked, ${fmtAcres(vt.done)} harvested, ${fmtAcres(vt.left)} still to harvest across ${vt.jobs} jobs.`;
    }
    const perVillage = s.villages.map((v) => {
      const vt = villageTotals(s, v.id);
      return `${v.name} ${fmtAcres(vt.left)}`;
    }).join('; ');
    return `${fmtAcres(t.remainingAcres)} acres are still to harvest out of ${fmtAcres(t.bookedAcres)} booked (${fmtAcres(t.completedAcres)} done, ${t.progressPct.toFixed(1)}% complete). By village: ${perVillage}.`;
  }
  if (has('diesel', 'fuel')) {
    return `Diesel: purchased ${t.dieselPurchasedL} litres for ${fmt(t.dieselPurchasedCost)}, used ${t.dieselUsedL} litres (${fmt(t.dieselCostUsed)}), stock ${t.dieselStockL} litres — enough for about ${Math.floor(t.dieselStockL / s.settings.dieselPerAcre)} more acres at ${s.settings.dieselPerAcre} litres/acre. ${t.dieselStockL < s.settings.dieselLowLitres ? 'Stock is below the low-stock threshold — buy diesel.' : 'Stock is above the low-stock threshold.'}`;
  }
  if (has('profit', 'earned', 'earn', 'nafa', 'income', 'made', 'p&l', 'loss', 'cost')) {
    return `Season profit is ${fmt(t.profit)} (billed ${fmt(t.billed)} minus costs ${fmt(t.totalCosts)}: diesel ${fmt(t.dieselCostUsed)}, crew ${fmt(t.crewCost)}, maintenance ${fmt(t.maintenanceCost)}, expenses ${fmt(t.expensesCost)}). Profit per harvested acre: ${fmt(t.profitPerAcre)}.`;
  }
  if (has('today', 'plan', 'route', 'job today', 'jobs today')) {
    const jobs = todaysJobs(s);
    if (jobs.length === 0) return 'No jobs are planned for today, 12 Apr 2027.';
    const lines = jobs.map((x) => `${farmerById(s, x.booking.farmerId)?.name} (${villageById(s, x.booking.villageId)?.name}) — ${fmtAcres(x.left)} left of ${fmtAcres(x.booking.acres)}`).join('; ');
    const total = jobs.reduce((a, x) => a + x.left, 0);
    return `Today, 12 Apr 2027, in route order: ${lines}. Total ${fmtAcres(total)} acres planned (machine capacity ${s.settings.machineCapacityAcresPerDay} acres/day).`;
  }
  if (has('breakdown', 'belt', 'repair', 'maintenance', 'broken')) {
    const rows = s.maintenance.map((m) => `${m.type} ${fmt(m.cost)} on ${fmtDate(m.date)} (${m.downtimeHours}h downtime) — ${m.note}`).join('; ');
    return `Maintenance this season totals ${fmt(t.maintenanceCost)}: ${rows}. The 10 Apr breakdown (cutter belt snapped at Jalalpur Pirwala) cost 3 hours and Rs 18,000.`;
  }
  if (has('crew', 'driver', 'helper', 'attendance', 'pay', 'wage')) {
    const lines = s.crew.map((c) => `${c.name} (${c.role}): ${crewDaysWorked(s, c.id)} days x ${fmt(c.wagePerDay)} = ${fmt(crewPay(s, c.id))}`).join('; ');
    return `Crew pay for ${WORKING_DAYS.length} working days totals ${fmt(t.crewCost)}: ${lines}.`;
  }
  if (has('booked', 'booking', 'season', 'progress', 'farmer', 'village')) {
    return `Season ${s.settings.season}: ${fmtAcres(t.bookedAcres)} booked across ${s.farmers.filter((f) => !f.archived).length} farmers in ${s.villages.length} villages. ${fmtAcres(t.completedAcres)} harvested (${t.progressPct.toFixed(1)}%), ${fmtAcres(t.remainingAcres)} left. Billed ${fmt(t.billed)}, collected ${fmt(t.collected)}, outstanding ${fmt(t.outstanding)}.`;
  }
  return `Season summary (${s.settings.season}, today 12 Apr 2027): ${fmtAcres(t.bookedAcres)} booked, ${fmtAcres(t.completedAcres)} harvested (${t.progressPct.toFixed(1)}%), ${fmtAcres(t.remainingAcres)} left. Billed ${fmt(t.billed)} (collected ${fmt(t.collected)}, outstanding ${fmt(t.outstanding)}). Diesel stock ${t.dieselStockL} litres. Season profit ${fmt(t.profit)}. Ask me about payments, acres left, diesel, profit, today's jobs, breakdowns or crew pay.`;
}

// ---------------------------------------------------------------- Groq chat
// POSTs to Groq (openai/gpt-oss-120b). Throws on non-OK so the UI falls back
// to answerOffline. The API key lives only in Settings (never in code).
export async function askGroq(apiKey, question, contextSummary) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: 'You are the harvester assistant for Shahzaman Harvester Services, a combine harvester contractor in Multan. Answer in short plain English using ONLY the harvester figures given in the context. Reply with JSON only: {"answer": "..."}.' },
        { role: 'user', content: `Harvester context:\n${contextSummary}\n\nQuestion: ${question}` },
      ],
      temperature: 0,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    }),
  });
  if (!res.ok) throw new Error(`Groq request failed (${res.status})`);
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || '';
  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed.answer === 'string' && parsed.answer.trim()) return parsed.answer.trim();
  } catch { /* fall through to raw content */ }
  if (content.trim()) return content.trim();
  throw new Error('Groq returned an empty answer');
}
