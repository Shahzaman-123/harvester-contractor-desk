// Verification script for Harvester Contractor Desk data layer.
// Run: node scripts/verify.mjs
// Every target below must reconcile — the script exits non-zero on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSeed, fmtPKR, fmtAcres, todayISO, WORKING_DAYS,
  farmerById, villageById, machineById, bookingById,
  bookingAcresDone, bookingAcresLeft, bookingStatus, bookingLastWorkDate,
  bookingAcresOnDate, machineLoadOnDate, checkBookingConflict,
  seasonTotals, farmerBilled, farmerPaid, farmerOutstanding,
  farmerAcresBooked, farmerAcresDone, farmerStatus, farmerOverdue,
  defaulterList, villageTotals, crewDaysWorked, crewPay, crewPayTotal,
  todaysJobs, addBooking, addWorkLog, recordReceipt, addDieselPurchase,
  canView, answerOffline,
} from '../src/lib/data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const s = buildSeed();
let fail = 0;
let pass = 0;
const check = (name, got, want) => {
  const ok = got === want;
  if (ok) pass++; else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${got}, want ${want}`);
};

// ---- Seed shape ----
check('farmers', s.farmers.length, 14);
check('villages', s.villages.length, 5);
check('machines', s.machines.length, 2);
check('bookings', s.bookings.length, 14);
check('work log rows (17 + 1 breakdown)', s.workLog.length, 18);
check('receipts', s.receipts.length, 9);
check('diesel purchases', s.dieselPurchases.length, 2);
check('crew members', s.crew.length, 3);
check('attendance rows (3 crew x 12 days)', s.attendance.length, 36);
check('maintenance rows', s.maintenance.length, 3);
check('expense rows', s.expenses.length, 2);
check('reminders', s.reminders.length, 6);
check('demo today is 12 Apr 2027', todayISO(), '2027-04-12');
check('working days', WORKING_DAYS.length, 12);

// ---- Booking statuses: 6 Done, 3 In progress, 5 Booked ----
const statusOf = (id) => bookingStatus(s, s.bookings.find((b) => b.id === id));
check('Done bookings', s.bookings.filter((b) => bookingStatus(s, b) === 'Done').length, 6);
check('In progress bookings', s.bookings.filter((b) => bookingStatus(s, b) === 'In progress').length, 3);
check('Booked bookings', s.bookings.filter((b) => bookingStatus(s, b) === 'Booked').length, 5);
check('Cancelled bookings', s.bookings.filter((b) => bookingStatus(s, b) === 'Cancelled').length, 0);
check('Haji status Done', statusOf('bk1'), 'Done');
check('Rana status In progress', statusOf('bk7'), 'In progress');
check('Allah Rakha status Booked', statusOf('bk10'), 'Booked');

// ---- Acres per booking (from the work log) ----
check('Haji acres done', bookingAcresDone(s, 'bk1'), 20);
check('Hussain acres done', bookingAcresDone(s, 'bk2'), 15);
check('Ahmed acres done', bookingAcresDone(s, 'bk3'), 18);
check('Bilal acres done', bookingAcresDone(s, 'bk4'), 12);
check('Ghulam acres done', bookingAcresDone(s, 'bk5'), 16);
check('Imran acres done', bookingAcresDone(s, 'bk6'), 15);
check('Rana acres done', bookingAcresDone(s, 'bk7'), 10);
check('Naveed acres done', bookingAcresDone(s, 'bk8'), 6);
check('Sheraz acres done', bookingAcresDone(s, 'bk9'), 2);
check('Allah Rakha acres done', bookingAcresDone(s, 'bk10'), 0);
check('Rana acres left', bookingAcresLeft(s, s.bookings[6]), 4);
check('Naveed acres left', bookingAcresLeft(s, s.bookings[7]), 4);
check('Sheraz acres left', bookingAcresLeft(s, s.bookings[8]), 6);

// ---- Season acres: booked 184, completed 114, left 70, progress 62.0% ----
const t = seasonTotals(s);
check('booked acres', t.bookedAcres, 184);
check('completed acres', t.completedAcres, 114);
check('remaining acres', t.remainingAcres, 70);
check('booked = completed + remaining', t.completedAcres + t.remainingAcres, t.bookedAcres);
check('season progress %', Number(t.progressPct.toFixed(1)), 62.0);
check('work log acres sum', s.workLog.reduce((a, w) => a + w.acres, 0), 114);
check('hours run', t.hoursRun, 87);
check('work log diesel sum', s.workLog.reduce((a, w) => a + w.dieselLitres, 0), 456);

// ---- Daily machine load never exceeds 12 acres/day ----
for (const d of ['2027-03-30', '2027-03-31', '2027-04-01', '2027-04-02', '2027-04-03', '2027-04-05', '2027-04-06', '2027-04-07', '2027-04-08', '2027-04-09']) {
  check(`machine load ${d} <= 12`, machineLoadOnDate(s, 'm1', d) <= 12, true);
}
check('load 30 Mar', machineLoadOnDate(s, 'm1', '2027-03-30'), 12);
check('load 2 Apr', machineLoadOnDate(s, 'm1', '2027-04-02'), 12);
check('load 9 Apr', machineLoadOnDate(s, 'm1', '2027-04-09'), 10);
check('load 12 Apr (today: 3 in-progress jobs, 14 ac — over capacity, flagged)', machineLoadOnDate(s, 'm1', '2027-04-12'), 14);
check('load 10 Apr (breakdown day)', machineLoadOnDate(s, 'm1', '2027-04-10'), 0);
check('load 13 Apr (Allah Rakha)', machineLoadOnDate(s, 'm1', '2027-04-13'), 12);
check('load 14 Apr (Boota day 1)', machineLoadOnDate(s, 'm1', '2027-04-14'), 12);
check('load 15 Apr (Boota 2 + Faqir 10)', machineLoadOnDate(s, 'm1', '2027-04-15'), 12);
check('load 16 Apr (Nazir)', machineLoadOnDate(s, 'm1', '2027-04-16'), 12);
check('load 17 Apr (Sattar)', machineLoadOnDate(s, 'm1', '2027-04-17'), 8);
check('Boota spans 2 days (14 ac)', bookingAcresOnDate(s, s.bookings[10], '2027-04-14') + bookingAcresOnDate(s, s.bookings[10], '2027-04-15'), 14);

// ---- Money: billed 513,000 = collected 385,000 + outstanding 128,000 ----
check('billed', t.billed, 513000);
check('collected', t.collected, 385000);
check('outstanding', t.outstanding, 128000);
check('collected + outstanding = billed', t.collected + t.outstanding, t.billed);
check('billed = completed acres x 4500', t.completedAcres * 4500, t.billed);

// Per-farmer billed / paid / outstanding
const perFarmer = [
  ['f1', 90000, 90000, 0], ['f2', 67500, 67500, 0], ['f3', 81000, 61000, 20000],
  ['f4', 54000, 54000, 0], ['f5', 72000, 40000, 32000], ['f6', 67500, 30000, 37500],
  ['f7', 45000, 20000, 25000], ['f8', 27000, 13500, 13500], ['f9', 9000, 9000, 0],
];
for (const [id, billed, paid, out] of perFarmer) {
  check(`${farmerById(s, id).name} billed`, farmerBilled(s, id), billed);
  check(`${farmerById(s, id).name} paid`, farmerPaid(s, id), paid);
  check(`${farmerById(s, id).name} outstanding`, farmerOutstanding(s, id), out);
}
check('booked farmers billed 0', farmerBilled(s, 'f10'), 0);
check('booked farmers paid 0', farmerPaid(s, 'f10'), 0);

// ---- Defaulters: 5 owe, top Imran Yousuf 37,500; only Ahmed overdue ----
const defs = defaulterList(s);
check('defaulters count', defs.length, 5);
check('top defaulter name', defs[0].farmer.name, 'Imran Yousuf');
check('top defaulter outstanding', defs[0].outstanding, 37500);
check('defaulter order 2', defs[1].farmer.name, 'Ghulam Abbas');
check('defaulter order 2 amount', defs[1].outstanding, 32000);
check('defaulter order 3', defs[2].farmer.name, 'Rana Ashfaq');
check('Ahmed Raza overdue (deadline 7 days, done 3 Apr)', farmerOverdue(s, 'f3'), true);
check('Ghulam Abbas not overdue (done 7 Apr)', farmerOverdue(s, 'f5'), false);
check('Imran Yousuf not overdue (done 8 Apr)', farmerOverdue(s, 'f6'), false);
check('Haji status Paid', farmerStatus(s, 'f1'), 'Paid');
check('Imran status Done (owes)', farmerStatus(s, 'f6'), 'Done');
check('Rana status In progress', farmerStatus(s, 'f7'), 'In progress');
check('Allah Rakha status Booked', farmerStatus(s, 'f10'), 'Booked');
check('Haji last work date', bookingLastWorkDate(s, 'bk1'), '2027-03-31');
check('Ahmed last work date', bookingLastWorkDate(s, 'bk3'), '2027-04-03');

// ---- Villages: booked / done / left ----
const villages = [
  ['v1', 47, 35, 12], ['v2', 44, 30, 14], ['v3', 41, 31, 10],
  ['v4', 36, 16, 20], ['v5', 16, 2, 14],
];
for (const [id, booked, done, left] of villages) {
  const vt = villageTotals(s, id);
  check(`${villageById(s, id).name} booked`, vt.booked, booked);
  check(`${villageById(s, id).name} done`, vt.done, done);
  check(`${villageById(s, id).name} left`, vt.left, left);
}
check('village booked sums to 184', villages.reduce((a, [, b]) => a + b, 0), 184);

// ---- Diesel: purchased 600 L / 165,000; used 456 L / 125,400; stock 144 L ----
check('diesel purchased litres', t.dieselPurchasedL, 600);
check('diesel purchased cost', t.dieselPurchasedCost, 165000);
check('diesel used litres', t.dieselUsedL, 456);
check('diesel cost used', t.dieselCostUsed, 125400);
check('diesel stock litres', t.dieselStockL, 144);
check('purchased = used + stock', t.dieselUsedL + t.dieselStockL, t.dieselPurchasedL);
check('used = completed acres x 4 L', t.completedAcres * 4, t.dieselUsedL);
check('used cost = 456 x 275', 456 * 275, t.dieselCostUsed);
check('diesel stock below 150 L threshold', t.dieselStockL < s.settings.dieselLowLitres, true);
check('diesel covers 36 more acres', Math.floor(t.dieselStockL / 4), 36);

// ---- Crew: 12 days each; driver 30,000; helpers 18,000 each; total 66,000 ----
check('driver days', crewDaysWorked(s, 'cr1'), 12);
check('helper 1 days', crewDaysWorked(s, 'cr2'), 12);
check('helper 2 days', crewDaysWorked(s, 'cr3'), 12);
check('driver pay', crewPay(s, 'cr1'), 30000);
check('helper 1 pay', crewPay(s, 'cr2'), 18000);
check('helper 2 pay', crewPay(s, 'cr3'), 18000);
check('crew total', crewPayTotal(s), 66000);
check('crew cost in totals', t.crewCost, 66000);

// ---- Maintenance: 45,000 (blades 12,000 + belts 18,000 + service 15,000) ----
check('maintenance total', t.maintenanceCost, 45000);
check('blades cost', s.maintenance.find((m) => m.type === 'Cutter-bar blades').cost, 12000);
check('belts cost', s.maintenance.find((m) => m.type === 'Belts').cost, 18000);
check('service cost', s.maintenance.find((m) => m.type === 'Service & oil').cost, 15000);
check('breakdown downtime hours', t.downtimeHours, 4);
check('breakdown count', t.breakdowns, 1);
check('breakdown log row exists', s.workLog.filter((w) => w.breakdown).length, 1);
check('breakdown log date', s.workLog.find((w) => w.breakdown).date, '2027-04-10');
check('breakdown log acres 0', s.workLog.find((w) => w.breakdown).acres, 0);
check('belts repair date 10 Apr', s.maintenance.find((m) => m.type === 'Belts').date, '2027-04-10');

// ---- Expenses: 12,000 (food 8,000 + misc 4,000) ----
check('expenses total', t.expensesCost, 12000);
check('food expense', s.expenses.find((e) => e.category === 'Food').amount, 8000);
check('misc expense', s.expenses.find((e) => e.category === 'Misc').amount, 4000);

// ---- P&L: costs 248,400; profit 264,600 ----
check('total costs', t.totalCosts, 248400);
check('costs = diesel + crew + maintenance + expenses', t.dieselCostUsed + t.crewCost + t.maintenanceCost + t.expensesCost, t.totalCosts);
check('season profit', t.profit, 264600);
check('profit = billed - costs', t.billed - t.totalCosts, t.profit);
check('profit per acre', Number(t.profitPerAcre.toFixed(2)), 2321.05);

// ---- Today's jobs (12 Apr): 3 jobs, 14 acres, route order ----
const today = todaysJobs(s);
check('today jobs count', today.length, 3);
check('today acres total', today.reduce((a, x) => a + x.left, 0), 14);
check('today first job (Jalalpur, name order)', farmerById(s, today[0].booking.farmerId).name, 'Chaudhry Naveed');
check('today second job', farmerById(s, today[1].booking.farmerId).name, 'Rana Ashfaq');
check('today third job (Shujabad)', farmerById(s, today[2].booking.farmerId).name, 'Malik Sheraz');
check('today over 12 ac capacity', today.reduce((a, x) => a + x.left, 0) > s.settings.machineCapacityAcresPerDay, true);

// ---- Booking conflict check ----
const clash = checkBookingConflict(s, { machineId: 'm1', date: '2027-04-13', acres: 6 });
check('6 ac on 13 Apr (12 booked) rejected', clash.ok, false);
check('clash message names Allah Rakha', clash.message.includes('Allah Rakha'), true);
check('clash message names 12 acres', clash.message.includes('12 acres'), true);
const free = checkBookingConflict(s, { machineId: 'm1', date: '2027-04-18', acres: 10 });
check('10 ac on 18 Apr (free) allowed', free.ok, true);
const clashBoota = checkBookingConflict(s, { machineId: 'm1', date: '2027-04-15', acres: 4 });
check('4 ac on 15 Apr (12 booked) rejected', clashBoota.ok, false);

// ---- addBooking round-trip + double-submit guard ----
let s2 = buildSeed();
const before = s2.bookings.length;
const added = addBooking(s2, { farmerId: 'f10', acres: 6, date: '2027-04-18', machineId: 'm1' }, 'test-key-1');
check('add booking succeeds', added.added, true);
s2 = added.store;
check('booking count +1 after add', s2.bookings.length, before + 1);
const dup = addBooking(s2, { farmerId: 'f10', acres: 6, date: '2027-04-18', machineId: 'm1' }, 'test-key-1');
check('second submit with same key not added', dup.added, false);
check('booking count still +1 after double submit', dup.store.bookings.length, before + 1);
const clashAdd = addBooking(s2, { farmerId: 'f11', acres: 6, date: '2027-04-13', machineId: 'm1' }, 'clash-key');
check('clashing booking rejected', clashAdd.added, false);
check('clash error names Allah Rakha', (clashAdd.error || '').includes('Allah Rakha'), true);
const badFarmer = addBooking(s2, { farmerId: 'nope', acres: 6, date: '2027-04-18', machineId: 'm1' }, 'bad-key');
check('unknown farmer rejected', badFarmer.added, false);

// ---- Work log: beyond-remaining rejected; diesel warning works ----
const overLog = addWorkLog(s, { bookingId: 'bk7', date: '2027-04-12', acres: 5, hours: 4 });
check('logging 5 ac when 4 left rejected', overLog.added, false);
check('over-log error names 4 ac left', (overLog.error || '').includes('4 ac'), true);
let s3 = buildSeed();
const big = addBooking(s3, { farmerId: 'f10', acres: 40, date: '2027-04-18', machineId: 'm1' }, 'big-key');
s3 = big.store;
const warnLog = addWorkLog(s3, { bookingId: big.booking.id, date: '2027-04-18', acres: 40, hours: 30 });
check('40 ac log added (within booking)', warnLog.added, true);
check('diesel warning fires (160 L needed, 144 in stock)', (warnLog.warning || '').includes('Diesel warning'), true);
const okLog = addWorkLog(s, { bookingId: 'bk7', date: '2027-04-12', acres: 4, hours: 3 });
check('4 ac log within remaining succeeds', okLog.added, true);
check('Rana done after logging 4 ac', bookingAcresDone(okLog.store, 'bk7'), 14);
check('season completed after log', seasonTotals(okLog.store).completedAcres, 118);

// ---- Receipt math: Rs 1,000 receipt drops Imran 37,500 -> 36,500 ----
const rc = recordReceipt(s, { farmerId: 'f6', amount: 1000, method: 'Cash', date: '2027-04-12' });
check('receipt recorded', rc.added, true);
check('Imran balance after Rs 1,000 receipt', farmerOutstanding(rc.store, 'f6'), 36500);
check('outstanding total after receipt', seasonTotals(rc.store).outstanding, 127000);
const rcTooBig = recordReceipt(s, { farmerId: 'f6', amount: 40000, method: 'Cash', date: '2027-04-12' });
check('receipt above balance rejected', rcTooBig.added, false);

// ---- Diesel purchase add ----
const dp = addDieselPurchase(s, { date: '2027-04-12', litres: 100, rate: 275, supplier: 'PSO Pump', paid: 27500 });
check('diesel purchase added', dp.added, true);
check('diesel stock after 100 L purchase', seasonTotals(dp.store).dieselStockL, 244);
check('diesel purchase amount', dp.store.dieselPurchases[dp.store.dieselPurchases.length - 1].amount, 27500);

// ---- Role gating ----
check('operator can view dashboard', canView('operator', 'dashboard'), true);
check('operator can view daily plan', canView('operator', 'plan'), true);
check('operator can view work log', canView('operator', 'worklog'), true);
check('operator can view roles', canView('operator', 'roles'), true);
check('operator cannot view P&L', canView('operator', 'pnl'), false);
check('operator cannot view payments', canView('operator', 'payments'), false);
check('operator cannot view farmers', canView('operator', 'farmers'), false);
check('operator cannot view settings', canView('operator', 'settings'), false);
check('operator cannot view chat', canView('operator', 'chat'), false);
check('operator cannot view bookings', canView('operator', 'bookings'), false);
check('operator cannot view diesel', canView('operator', 'diesel'), false);
check('owner can view everything', canView('owner', 'pnl') && canView('owner', 'settings') && canView('owner', 'payments') && canView('owner', 'chat'), true);

// ---- Offline chat answers from live data ----
const a1 = answerOffline(s, 'who still owes payment?');
check('chat owe: mentions Imran 37,500', a1.includes('37,500'), true);
check('chat owe: mentions total 128,000', a1.includes('128,000'), true);
check('chat owe: no undefined/NaN', !/undefined|NaN/.test(a1), true);
const a2 = answerOffline(s, 'how many acres are left in Bosan?');
check('chat Bosan: mentions 14 ac left', a2.includes('14 ac'), true);
const a3 = answerOffline(s, 'what is the diesel stock?');
check('chat diesel: mentions 144', a3.includes('144'), true);
check('chat diesel: mentions 456 litres used', a3.includes('456'), true);
const a4 = answerOffline(s, 'what is the season profit?');
check('chat profit: mentions 264,600', a4.includes('264,600'), true);
const a5 = answerOffline(s, 'what are today\'s jobs?');
check('chat today: mentions Rana Ashfaq', a5.includes('Rana Ashfaq'), true);
check('chat today: mentions 14 ac', a5.includes('14 ac'), true);
const a6 = answerOffline(s, 'tell me about the breakdown');
check('chat breakdown: mentions Jalalpur Pirwala', a6.includes('Jalalpur Pirwala'), true);
check('chat breakdown: mentions 18,000', a6.includes('18,000'), true);
const a7 = answerOffline(s, 'how much does the crew cost?');
check('chat crew: mentions 66,000', a7.includes('66,000'), true);

// ---- Groq request shape (source inspection) ----
const dataSrc = fs.readFileSync(path.join(ROOT, 'src/lib/data.js'), 'utf-8');
check('Groq endpoint in data.js', dataSrc.includes('https://api.groq.com/openai/v1/chat/completions'), true);
check('Groq model openai/gpt-oss-120b', dataSrc.includes('openai/gpt-oss-120b'), true);
check('Groq Bearer auth header', dataSrc.includes('Bearer'), true);
check('Groq JSON-only response format', dataSrc.includes("response_format: { type: 'json_object' }"), true);
check('Groq key default empty in seed', dataSrc.includes("groqKey: ''"), true);

// ---- Source hygiene: no secrets, no dangerous HTML, English UI ----
const srcFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jsx?|css|html)$/.test(e.name)) srcFiles.push(p);
  }
})(path.join(ROOT, 'src'));
let srcText = '';
for (const f of srcFiles) srcText += fs.readFileSync(f, 'utf-8') + '\n';
srcText += fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
check('no real Groq/OpenAI keys in src', !/(gsk_[A-Za-z0-9]{20,}|sk-[a-zA-Z0-9]{10,})/.test(srcText), true);
check('no dangerouslySetInnerHTML', !srcText.includes('dangerouslySetInnerHTML'), true);
check('no Arabic-script Urdu in UI (footer is Roman Urdu)', !/[\u0600-\u06FF]/.test(srcText), true);
check('footer line present', srcText.includes('Fasal ka waqt, koi der nahi.'), true);
check('no raw JSON export helper', !/downloadJSON|Blob.*application\/json/.test(srcText), true);
check('all 17 module labels present in App nav', ['Dashboard', 'Season & Machines', 'Bookings', 'Daily Plan', 'Work Log', 'Farmers', 'Payments', 'Crew', 'Diesel', 'Maintenance', 'Money & P&L', 'Expenses', 'Villages & Route', 'Reminders', 'Reports', 'Settings', 'Roles & Access', 'Harvester Chat'].every((l) => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.jsx'), 'utf-8');
  return appSrc.includes(l);
}), true);

console.log(`\n${pass} passed, ${fail} failed`);
console.log(fail === 0 ? 'ALL CHECKS PASSED' : `${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
