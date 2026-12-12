// Harvester Contractor Desk — app shell: sidebar nav, role switcher, view routing.
// Roles: Owner (everything) / Operator (today's jobs + work log only —
// NO money, NO farmer balances, NO P&L, NO settings, NO chat).
// Access is enforced per route here AND in the views.
import React, { useState } from 'react';
import { loadStore, saveStore, fmtPKR, fmtAcres, canView, seasonTotals, todaysJobs, defaulterList } from './lib/data.js';
import { Dashboard, Season, Bookings, DailyPlan, WorkLog } from './views/ops.jsx';
import { Farmers, Payments, Crew, Diesel, Maintenance, PnL, Expenses, Villages, Reminders, Reports } from './views/money.jsx';
import { Settings, Roles, Chat } from './views/admin.jsx';

const NAV = [
  { section: 'Operations' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'season', label: 'Season & Machines' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'plan', label: 'Daily Plan' },
  { id: 'worklog', label: 'Work Log' },
  { id: 'farmers', label: 'Farmers' },
  { id: 'payments', label: 'Payments' },
  { section: 'Money' },
  { id: 'crew', label: 'Crew' },
  { id: 'diesel', label: 'Diesel' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'pnl', label: 'Money & P&L' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'villages', label: 'Villages & Route' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'reports', label: 'Reports' },
  { section: 'Admin' },
  { id: 'settings', label: 'Settings' },
  { id: 'roles', label: 'Roles & Access' },
  { id: 'chat', label: 'Harvester Chat' },
];

export default function App() {
  const [store, setStore] = useState(() => loadStore());
  const [view, setView] = useState('dashboard');
  const [role, setRole] = useState('owner');

  const save = (next) => { saveStore(next); setStore({ ...next }); };

  const visibleNav = NAV.filter((n) => !n.id || canView(role, n.id));
  const activeView = canView(role, view) ? view : 'dashboard';

  const renderView = () => {
    const props = { s: store, save, role, go: setView };
    switch (activeView) {
      case 'dashboard': return <Dashboard {...props} />;
      case 'season': return <Season {...props} />;
      case 'bookings': return <Bookings {...props} />;
      case 'plan': return <DailyPlan {...props} />;
      case 'worklog': return <WorkLog {...props} />;
      case 'farmers': return <Farmers {...props} />;
      case 'payments': return <Payments {...props} />;
      case 'crew': return <Crew {...props} />;
      case 'diesel': return <Diesel {...props} />;
      case 'maintenance': return <Maintenance {...props} />;
      case 'pnl': return <PnL {...props} />;
      case 'expenses': return <Expenses {...props} />;
      case 'villages': return <Villages {...props} />;
      case 'reminders': return <Reminders {...props} />;
      case 'reports': return <Reports {...props} />;
      case 'settings': return <Settings {...props} />;
      case 'roles': return <Roles {...props} />;
      case 'chat': return <Chat {...props} />;
      default: return <Dashboard {...props} />;
    }
  };

  const t = seasonTotals(store);
  const today = todaysJobs(store);
  const defs = defaulterList(store);

  return (
    <div className="no-print flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-[#14532d] bg-[#14532d] text-white lg:min-h-screen lg:w-60 lg:border-b-0">
        <div className="px-4 py-4">
          <h1 className="text-lg font-bold leading-tight">Harvester Contractor Desk</h1>
          <p className="text-xs text-[#fde68a]">{store.settings.contractorName}</p>
          <p className="mt-1 text-[11px] text-[#fcd34d]">Per-acre bookings · diesel · crew · season P&amp;L</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible">
          {visibleNav.map((n) =>
            n.section ? (
              <p key={n.section} className="hidden px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#fcd34d] lg:block">{n.section}</p>
            ) : (
              <button key={n.id} onClick={() => setView(n.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-left text-sm font-semibold ${activeView === n.id ? 'bg-[#166534] text-white' : 'text-[#dcfce7] hover:bg-[#166534]/60'}`}>
                {n.label}
              </button>
            )
          )}
        </nav>
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#fde9c8] bg-white px-4 py-3">
          <p className="text-sm text-[#78716c]">
            {store.settings.season} · Today 12 Apr 2027 · <b className="text-[#292524]">{t.bookedAcres} ac booked</b> · {t.completedAcres} ac done
            {t.dieselStockL < store.settings.dieselLowLitres && <span> · <b className="text-[#9b1c1c]">Diesel low: {t.dieselStockL} L</b></span>}
            {defs.length > 0 && <span> · <b className="text-[#9b1c1c]">{defs.length} farmers owe</b></span>}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-[#78716c]">Role:</span>
            <select className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 font-semibold" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="owner">Owner</option>
              <option value="operator">Operator / Driver</option>
            </select>
            {role === 'operator' && <span className="text-xs font-semibold text-[#166534]">Field view: today&apos;s jobs + work log only</span>}
          </div>
        </header>
        <div className="mx-auto max-w-6xl p-4">{renderView()}</div>
        <footer className="pb-6 pt-2 text-center text-xs text-[#a8a29e]">Fasal ka waqt, koi der nahi.</footer>
      </main>
    </div>
  );
}
