# Harvester Contractor Desk

A complete working web app for a combine harvester contractor: per-acre
bookings, village route planning, daily work log, diesel, crew pay,
maintenance and breakdowns, farmer ledger, season P&L — all in
localStorage, no backend, no secrets in the code.

- **Stack:** React 19 + Vite + Tailwind CSS 4, localStorage only.
- **Prompt:** PROMPT 17 in `~/workspace/your_files/bolt-weekend-prompts/bolt-new-saas-prompts-2026-11-22.md`
  (EXPANDED v2, Dec 12, 2026 — 17 modules + all 13 SaaS lessons).
- **Demo "today":** 12 Apr 2027 (fixed inside the demo data — the app does
  NOT use the real calendar date for the demo season).

## The 17 modules

1. **Dashboard** — season overview: booked / harvested acres, progress %,
   billed vs collected vs outstanding, diesel stock, today's jobs in route
   order, breakdowns, top defaulters, crew on duty. Operator role sees
   today's jobs only — no money figures.
2. **Season & Machines** — Wheat 2027 season, Rs 4,500/acre, combine
   New Holland TC 5.90 (12 acres/day) + tractor-trolley, machine status
   (Working / In maintenance / Idle), season schedule with daily loads.
3. **Bookings** — farmer, village, acres, start date, machine, status
   (Booked → In progress → Done). Full CRUD, prominent "+ New Booking"
   button, double-submit protection (idempotency key), cancel / reschedule
   with same-machine same-day conflict check, season calendar panel.
   A booking over 12 acres spans consecutive days at 12 acres/day.
4. **Daily Plan** — today's jobs in village route order with acres,
   expected hours and diesel estimate; over-capacity flagged (14 ac
   planned vs 12 ac/day on 12 Apr).
5. **Work Log** — per job, date, acres completed, hours run, diesel used
   (4 L/acre), breakdown note. Running completed-acres per farmer with
   bars. Logging more acres than a booking has left is rejected; logging
   beyond the diesel in stock warns.
6. **Farmers** — 14 farmers: name, village, phone, CNIC (collected at
   first booking — a booking is refused without it), acres booked/done,
   billed / paid / outstanding, status, overdue flag. Full CRUD; archiving
   keeps the ledger as an archived statement.
7. **Payments** — cash / bank / JazzCash receipts, partial payments,
   running balance, defaulter list sorted by amount owed with one-tap
   WhatsApp reminder text. Every payment issues a clean printable receipt
   (print CSS hides nav/sidebar — only the receipt prints). Receipts above
   the balance are rejected.
8. **Crew** — driver + 2 helpers with per-day pay; daily attendance the
   crew mark THEMSELVES, visible at the top of the Crew page; season pay
   sheet per person; attendance register.
9. **Diesel** — purchases (litres + rate + supplier), stock tracked live
   and reduced by acres harvested (4 L/acre), low-diesel alert on the
   Dashboard, diesel used per day.
10. **Maintenance** — repairs logged (cutter-bar blades, belts, service/oil,
    tyre) with cost, date, mechanic, downtime hours. The 10 Apr breakdown
    (cutter belt snapped at Jalalpur Pirwala, 3 hours lost, Rs 18,000)
    flags the affected Jalalpur bookings for rescheduling. Full CRUD.
11. **Money & P&L** — billed revenue vs diesel + crew + maintenance +
    expenses; profit per acre and per village. Money reconciles: billed =
    collected + outstanding; diesel purchased = used + in stock.
12. **Expenses** — food, transport, spare parts, rent, misc — logged per
    season, included in P&L.
13. **Villages & Route** — 5 villages with distance/order from base, acres
    booked per village, route order (move up/down), village-wise booking
    sheet.
14. **Reminders** — WhatsApp text templates for booking confirmation,
    harvest-day notice, payment due, diesel low. One-tap copy per farmer,
    with real amounts and dates filled in.
15. **Reports & exports** — village booking sheet, season P&L, farmer
    statement, crew pay sheet, diesel register, maintenance log — polished
    printable HTML tables. Never a raw JSON download (JSON backup is
    owner-only, hidden in Settings, labelled "Backup").
16. **Settings** — season, per-acre rate, machine capacity + diesel
    litres/acre, payment deadline days, contractor name + phone for
    receipts, WhatsApp number, Groq API key (empty by default). Owner-only.
17. **Roles** — Owner (everything) vs Operator/Driver (today's jobs +
    work log only; NO money, NO farmer balances, NO P&L, NO settings,
    NO chat). Enforced on every route, not just by hiding the menu.
18. **Harvester Chat** — Groq chatbot (key from console.groq.com, stored
    only in Settings); answers from LIVE app data, or offline answers when
    no key is saved. Never invents numbers.

## Demo data — verification targets (must reconcile)

- **Season:** Wheat 2027, demo today 12 Apr 2027. Rate Rs 4,500/acre.
  1 combine (New Holland TC 5.90, 12 acres/day) + 1 tractor-trolley.
- **14 farmers, 5 villages, 184 acres booked.** Done 6 jobs / 96 acres;
  In progress 3 jobs (18 of 32 acres done); Booked 5 jobs / 56 acres.
  Completed 114 acres; 70 acres still to harvest; progress 62.0%.
- **Money:** billed Rs 513,000 (114 × Rs 4,500) = collected Rs 385,000 +
  outstanding Rs 128,000. Top outstanding: Imran Yousuf Rs 37,500.
  Only Ahmed Raza (Rs 20,000) is past the 7-day payment deadline.
- **Diesel:** purchased 600 L @ Rs 275 = Rs 165,000; used 456 L
  (114 ac × 4 L/ac) = Rs 125,400; stock 144 L (below the 150 L threshold).
- **Crew:** 12 working days — driver Rs 2,500/day = Rs 30,000;
  2 helpers Rs 1,500/day each = Rs 36,000; crew total Rs 66,000.
- **Maintenance:** Rs 45,000 (cutter-bar blades 12,000 + belts 18,000 +
  service/oil 15,000). Breakdown 10 Apr: cutter belt snapped at
  Jalalpur Pirwala, 3 hours lost, Rs 18,000 repair (the belts line).
- **Expenses:** Rs 12,000 (food 8,000 + misc 4,000).
- **P&L:** costs Rs 248,400 (125,400 + 66,000 + 45,000 + 12,000);
  season profit Rs 264,600 (513,000 − 248,400); profit per harvested acre
  Rs 2,321.05.
- **Today (12 Apr):** 3 jobs in route order — Chaudhry Naveed (Jalalpur,
  4 ac left), Rana Ashfaq (Jalalpur, 4 ac left), Malik Sheraz (Shujabad
  Road, 6 ac left) — 14 acres planned, 2 over the 12 ac/day capacity.

## Corrections / notes (arithmetic checked against the brief)

- **Downtime is 4 hours, not 3.** The brief's breakdown line says 3 hours
  lost (10 Apr belt snap). The seed also has a 1-hour service/oil entry
  (5 Apr). Total downtime in the app = 3 h breakdown + 1 h service =
  4 hours. The 3-hour figure is shown on the breakdown itself; the
  season total is 4.
- **Sundays are rest days.** The 12 working days are 30–31 Mar and
  1, 2, 3, 5, 6, 7, 8, 9, 10, 12 Apr — Sundays 4 Apr and 11 Apr have no
  work and no attendance. The breakdown day (10 Apr) counts as a working
  day: the crew was on site, 3 hours were lost, no acres harvested.
- **A 14-acre booking spans 2 days.** Muhammad Boota (14 ac, from 14 Apr)
  is allocated 12 ac on 14 Apr + 2 ac on 15 Apr, so no day exceeds the
  12 ac/day machine capacity. Faqir Hussain (10 ac) fills 15 Apr to 12.
- **Today's route order within a village is alphabetical.** Both Jalalpur
  jobs are listed Chaudhry Naveed before Rana Ashfaq (village order first,
  then farmer name).

## Verify

```
npm install
node scripts/verify.mjs   # ~170 checks — data, money, diesel, crew, P&L,
                          # conflict checks, CRUD round-trips, roles, chat,
                          # no-secrets + no-HTML-injection scan
npm run build
```

## Design

Clean professional style, golden wheat + deep green accent. Entire UI in
English; one small light-grey Roman Urdu footer line only:
"Fasal ka waqt, koi der nahi." No emojis in UI. Mobile-responsive.
localStorage only — no backend, no secrets in the code.
