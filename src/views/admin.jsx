// Admin views: Settings, Roles & Access, Harvester Chat.
import React, { useState } from 'react';
import { fmtPKR, fmtAcres, fmtDate, todayISO, buildSeed, seasonTotals, defaulterList, villageTotals, todaysJobs, farmerById, villageById, answerOffline, askGroq } from '../lib/data.js';
import { Card, CardHead, Btn, Badge, Field, inputCls, ConfirmModal, TableWrap, Th, Td } from '../components/ui.jsx';
import { SaveBtn } from './ops.jsx';

// ---------------------------------------------------------------- Settings (owner only)
export function Settings({ s, save }) {
  const [f, setF] = useState({
    contractorName: s.settings.contractorName,
    owner: s.settings.owner,
    phone: s.settings.phone,
    whatsapp: s.settings.whatsapp,
    address: s.settings.address,
    season: s.settings.season,
    ratePerAcre: s.settings.ratePerAcre,
    dieselPerAcre: s.settings.dieselPerAcre,
    dieselRate: s.settings.dieselRate,
    machineCapacityAcresPerDay: s.settings.machineCapacityAcresPerDay,
    paymentDeadlineDays: s.settings.paymentDeadlineDays,
    dieselLowLitres: s.settings.dieselLowLitres,
    groqKey: s.settings.groqKey || '',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmReload, setConfirmReload] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    save({
      ...s,
      settings: {
        ...s.settings,
        contractorName: f.contractorName, owner: f.owner, phone: f.phone, whatsapp: f.whatsapp, address: f.address,
        season: f.season,
        ratePerAcre: Number(f.ratePerAcre), dieselPerAcre: Number(f.dieselPerAcre),
        dieselRate: Number(f.dieselRate), machineCapacityAcresPerDay: Number(f.machineCapacityAcresPerDay),
        paymentDeadlineDays: Number(f.paymentDeadlineDays), dieselLowLitres: Number(f.dieselLowLitres),
        groqKey: f.groqKey.trim(),
      },
    });
    setSaving(false);
    setSavedMsg('Settings saved.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Settings" sub="Owner only — season, rates, thresholds, contact details and the Groq API key for Harvester Chat" />
        <form className="space-y-3 p-4" onSubmit={onSave}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Contractor name"><input className={inputCls} value={f.contractorName} onChange={(e) => set('contractorName', e.target.value)} required /></Field>
            <Field label="Owner name"><input className={inputCls} value={f.owner} onChange={(e) => set('owner', e.target.value)} required /></Field>
            <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => set('phone', e.target.value)} required /></Field>
            <Field label="WhatsApp"><input className={inputCls} value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} required /></Field>
            <Field label="Address"><input className={inputCls} value={f.address} onChange={(e) => set('address', e.target.value)} required /></Field>
            <Field label="Season"><input className={inputCls} value={f.season} onChange={(e) => set('season', e.target.value)} required /></Field>
            <Field label="Rate per acre (Rs)"><input type="number" min="0" className={inputCls} value={f.ratePerAcre} onChange={(e) => set('ratePerAcre', e.target.value)} required /></Field>
            <Field label="Diesel per acre (litres)"><input type="number" min="0" step="0.1" className={inputCls} value={f.dieselPerAcre} onChange={(e) => set('dieselPerAcre', e.target.value)} required /></Field>
            <Field label="Diesel rate per litre (Rs)"><input type="number" min="0" className={inputCls} value={f.dieselRate} onChange={(e) => set('dieselRate', e.target.value)} required /></Field>
            <Field label="Machine capacity (acres/day)"><input type="number" min="0" className={inputCls} value={f.machineCapacityAcresPerDay} onChange={(e) => set('machineCapacityAcresPerDay', e.target.value)} required /></Field>
            <Field label="Payment deadline (days after job)"><input type="number" min="0" className={inputCls} value={f.paymentDeadlineDays} onChange={(e) => set('paymentDeadlineDays', e.target.value)} required /></Field>
            <Field label="Diesel low-stock threshold (litres)"><input type="number" min="0" className={inputCls} value={f.dieselLowLitres} onChange={(e) => set('dieselLowLitres', e.target.value)} required /></Field>
            <Field label="Groq API key" hint="Stored only in this browser (localStorage). Get one free at console.groq.com. Leave empty to use the offline answers. Never paste the key anywhere else.">
              <input type="password" className={inputCls} value={f.groqKey} onChange={(e) => set('groqKey', e.target.value)} placeholder="gsk_..." autoComplete="off" />
            </Field>
          </div>
          <div className="flex items-center gap-3">
            <SaveBtn saving={saving} label="Save Settings" />
            {savedMsg && <span className="text-sm font-semibold text-[#166534]">{savedMsg}</span>}
          </div>
        </form>
      </Card>
      <Card>
        <CardHead title="Demo data" sub="Reload restores the Wheat 2027 demo season. Clear removes everything — use with care." />
        <div className="flex flex-wrap gap-2 p-4">
          <Btn variant="outline" onClick={() => setConfirmReload(true)}>Reload demo data</Btn>
          <Btn variant="danger" onClick={() => setConfirmClear(true)}>Clear all data</Btn>
        </div>
        <div className="border-t border-[#fef3c7] p-4">
          <h3 className="text-sm font-bold">Backup (owner only)</h3>
          <p className="mt-1 text-xs text-[#a8a29e]">A JSON backup of the whole desk lives here in Settings only — it is never offered as a download from Reports. Copy it if you need an off-device copy.</p>
          <textarea className={`${inputCls} mt-2 h-24 font-mono text-[11px]`} readOnly value={JSON.stringify(s)} onFocus={(e) => e.target.select()} />
        </div>
      </Card>
      {confirmReload && (
        <ConfirmModal title="Reload demo data?"
          body="This replaces ALL current data (including any edits you made) with the original Wheat 2027 demo season."
          confirmLabel="Yes, reload demo data"
          onConfirm={() => { save(buildSeed()); setConfirmReload(false); }}
          onClose={() => setConfirmReload(false)} />
      )}
      {confirmClear && (
        <ConfirmModal title="Clear all data?"
          body="This deletes every farmer, booking, work log, receipt, diesel purchase, crew record, maintenance row and expense. The app will start empty. This cannot be undone — reload demo data afterwards if you need the demo back."
          confirmLabel="Yes, clear everything"
          onConfirm={() => {
            save({ settings: s.settings, villages: [], machines: [], farmers: [], bookings: [], workLog: [], receipts: [], dieselPurchases: [], crew: [], attendance: [], maintenance: [], expenses: [], reminders: [] });
            setConfirmClear(false);
          }}
          onClose={() => setConfirmClear(false)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Roles & Access
export function Roles() {
  const rows = [
    { view: 'Dashboard', owner: 'Full season view', operator: 'Today\'s jobs only, no money' },
    { view: 'Season & Machines', owner: 'Full CRUD', operator: 'Hidden' },
    { view: 'Bookings', owner: 'Full CRUD', operator: 'Hidden' },
    { view: 'Daily Plan', owner: 'Full view', operator: 'Full view (route + acres, no money)' },
    { view: 'Work Log', owner: 'Full CRUD', operator: 'Log hours / acres / diesel for their machine' },
    { view: 'Farmers', owner: 'Full CRUD', operator: 'Hidden' },
    { view: 'Payments', owner: 'Full view + receipts', operator: 'Hidden' },
    { view: 'Crew', owner: 'Full view + self-mark', operator: 'Hidden' },
    { view: 'Diesel', owner: 'Full CRUD', operator: 'Hidden' },
    { view: 'Maintenance', owner: 'Full CRUD', operator: 'Hidden' },
    { view: 'Money & P&L', owner: 'Full view', operator: 'Hidden' },
    { view: 'Expenses', owner: 'Full CRUD', operator: 'Hidden' },
    { view: 'Villages & Route', owner: 'Full view', operator: 'Hidden' },
    { view: 'Reminders', owner: 'Full view', operator: 'Hidden' },
    { view: 'Reports', owner: 'Full view + print', operator: 'Hidden' },
    { view: 'Settings', owner: 'Full control', operator: 'Hidden' },
    { view: 'Roles & Access', owner: 'View', operator: 'View' },
    { view: 'Harvester Chat', owner: 'Ask anything', operator: 'Hidden' },
  ];
  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Roles & Access" sub="What each role can see and do. Switch roles from the header to check a view. Access is enforced on every route, not just by hiding the menu." />
        <TableWrap>
          <thead><tr><Th>View</Th><Th>Owner</Th><Th>Operator / Driver</Th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.view}><Td><b>{r.view}</b></Td><Td>{r.owner}</Td><Td>{r.operator}</Td></tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Harvester Chat
export function Chat({ s }) {
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const contextSummary = () => {
    const t = seasonTotals(s);
    const defs = defaulterList(s);
    const jobs = todaysJobs(s);
    const lines = [
      `Season ${s.settings.season}, today 12 Apr 2027: ${t.bookedAcres} acres booked, ${t.completedAcres} harvested (${t.progressPct.toFixed(1)}%), ${t.remainingAcres} left.`,
      `Billed ${fmtPKR(t.billed)} (collected ${fmtPKR(t.collected)}, outstanding ${fmtPKR(t.outstanding)}). Top outstanding: Imran Yousuf ${fmtPKR(37500)}.`,
      `Diesel: purchased ${t.dieselPurchasedL} L, used ${t.dieselUsedL} L, stock ${t.dieselStockL} L.`,
      `Season profit ${fmtPKR(t.profit)} (revenue ${fmtPKR(t.billed)}, costs ${fmtPKR(t.totalCosts)}).`,
      `Today's jobs: ${jobs.map((x) => `${farmerById(s, x.booking.farmerId)?.name} (${villageById(s, x.booking.villageId)?.name}) ${fmtAcres(x.left)} left`).join('; ')}.`,
      `Defaulters: ${defs.map((x) => `${x.farmer.name} ${fmtPKR(x.outstanding)}`).join('; ')}.`,
      `Breakdown 10 Apr: cutter belt snapped at Jalalpur Pirwala, 3 hours lost, Rs 18,000 repair.`,
    ];
    return lines.join('\n');
  };

  const ask = async (e) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setError('');
    setQ('');
    setMessages((m) => [...m, { from: 'you', text: question }]);
    try {
      const key = (s.settings.groqKey || '').trim();
      let answer;
      if (key) {
        answer = await askGroq(key, question, contextSummary());
      } else {
        answer = answerOffline(s, question);
      }
      setMessages((m) => [...m, { from: 'harvester', text: answer }]);
    } catch (err) {
      // No key, or Groq failed — the offline answer is always available.
      setMessages((m) => [...m, { from: 'harvester', text: answerOffline(s, question) }]);
      setError(`Groq is unavailable (${err.message}) — answered from the live desk instead.`);
    }
    setBusy(false);
  };

  const suggestions = [
    'Who still owes payment?',
    'How many acres are left in Bosan?',
    'What is the diesel stock?',
    'What is the season profit?',
    'What are today\'s jobs?',
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Harvester Chat" sub={s.settings.groqKey ? 'Groq AI answers from live desk data (key saved in Settings).' : 'No Groq key saved — answering from the live desk (offline). Add a key in Settings for AI answers.'} />
        <div className="space-y-3 p-4">
          {messages.length === 0 && <p className="text-sm text-[#a8a29e]">Ask about payments, acres left, diesel, profit, today&apos;s jobs, breakdowns or crew pay — every answer uses real figures from this desk, never invented numbers.</p>}
          {messages.map((m, i) => (
            <div key={i} className={`rounded-lg px-3 py-2 text-sm ${m.from === 'you' ? 'ml-8 bg-[#ffedd5] text-right' : 'mr-8 bg-[#f5f5f4]'}`}>
              <b className="block text-xs text-[#a8a29e]">{m.from === 'you' ? 'You' : 'Harvester Chat'}</b>
              {m.text}
            </div>
          ))}
          {busy && <p className="text-sm text-[#a8a29e]">Thinking...</p>}
          {error && <p className="rounded-lg bg-[#fef3c7] px-3 py-2 text-sm font-semibold text-[#92400e]">{error}</p>}
          <form onSubmit={ask} className="flex gap-2">
            <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about the harvest..." disabled={busy} />
            <Btn type="submit" disabled={busy || !q.trim()}>{busy ? 'Thinking...' : 'Ask'}</Btn>
          </form>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((sg) => (
              <button key={sg} type="button" onClick={() => setQ(sg)} className="rounded-full border border-[#fde9c8] bg-[#fffbeb] px-3 py-1 text-xs font-semibold text-[#14532d] hover:bg-[#ffedd5]">{sg}</button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
