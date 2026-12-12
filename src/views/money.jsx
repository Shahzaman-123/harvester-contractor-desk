// Money views: Farmers & ledger, Payments & receipts, Crew & attendance,
// Diesel, Maintenance, Money & P&L, Expenses, Villages & Route,
// Reminders, Reports.
import React, { useState } from 'react';
import {
  fmtPKR, fmtAcres, fmtDate, todayISO,
  farmerById, villageById, machineById, crewById,
  bookingAcresDone, bookingStatus,
  seasonTotals, farmerBilled, farmerPaid, farmerOutstanding,
  farmerAcresBooked, farmerAcresDone, farmerStatus, farmerOverdue,
  defaulterList, villageTotals, crewDaysWorked, crewPay, crewPayTotal,
  recordReceipt, addDieselPurchase, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, statusTone, Field, inputCls, Modal, ConfirmModal, TableWrap, Th, Td, PrintArea } from '../components/ui.jsx';
import { SaveBtn, whatsappLink } from './ops.jsx';

const Stat = ({ label, value, sub, tone }) => (
  <Card className="p-4">
    <p className="text-xs font-semibold uppercase tracking-wide text-[#a8a29e]">{label}</p>
    <p className={`mt-1 text-xl font-bold ${tone === 'red' ? 'text-[#9b1c1c]' : tone === 'green' ? 'text-[#166534]' : 'text-[#14532d]'}`}>{value}</p>
    {sub && <p className="mt-0.5 text-xs text-[#a8a29e]">{sub}</p>}
  </Card>
);

// ---------------------------------------------------------------- Farmers
export function Farmers({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [f, setF] = useState({ name: '', villageId: 'v1', phone: '', cnic: '', khataAllowed: true });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const openAdd = () => {
    setEditing(null);
    setF({ name: '', villageId: 'v1', phone: '', cnic: '', khataAllowed: true });
    setShowForm(true);
  };
  const openEdit = (x) => {
    setEditing(x);
    setF({ name: x.name, villageId: x.villageId, phone: x.phone, cnic: x.cnic || '', khataAllowed: x.khataAllowed });
    setShowForm(true);
  };
  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const name = f.name.trim();
    if (!name || !f.phone.trim() || !f.cnic.trim()) { setSaving(false); return; }
    if (editing) {
      save({ ...s, farmers: s.farmers.map((x) => x.id === editing.id ? { ...x, name, villageId: f.villageId, phone: f.phone.trim(), cnic: f.cnic.trim(), khataAllowed: f.khataAllowed } : x) });
    } else {
      save({ ...s, farmers: [...s.farmers, { id: uid('f'), name, villageId: f.villageId, phone: f.phone.trim(), cnic: f.cnic.trim(), khataAllowed: f.khataAllowed, archived: false }] });
    }
    setSaving(false);
    setShowForm(false);
  };

  const active = s.farmers.filter((x) => !x.archived);
  const archived = s.farmers.filter((x) => x.archived);
  const list = showArchived ? archived : active;

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Farmers" sub="14 farmers — CNIC collected at first booking, verification status shown"
          right={<div className="flex gap-2"><Btn variant="outline" onClick={() => setShowArchived(!showArchived)}>{showArchived ? 'Show active' : `Archived (${archived.length})`}</Btn><Btn onClick={openAdd}>+ New Farmer</Btn></div>} />
        <TableWrap>
          <thead><tr><Th>Farmer</Th><Th>Village</Th><Th>CNIC</Th><Th>Acres</Th><Th>Billed</Th><Th>Paid</Th><Th>Outstanding</Th><Th>Status</Th><Th></Th></tr></thead>
          <tbody>
            {list.map((x) => {
              const out = farmerOutstanding(s, x.id);
              const status = farmerStatus(s, x.id);
              const overdue = farmerOverdue(s, x.id);
              return (
                <tr key={x.id}>
                  <Td><b>{x.name}</b><br /><span className="text-xs text-[#a8a29e]">{x.phone}</span></Td>
                  <Td>{villageById(s, x.villageId)?.name}</Td>
                  <Td>{x.cnic || '-'}<br />{x.cnic ? <Badge tone="green">CNIC on file</Badge> : <Badge tone="amber">CNIC pending</Badge>}</Td>
                  <Td>{fmtAcres(farmerAcresDone(s, x.id))} / {fmtAcres(farmerAcresBooked(s, x.id))}</Td>
                  <Td>{fmtPKR(farmerBilled(s, x.id))}</Td>
                  <Td>{fmtPKR(farmerPaid(s, x.id))}</Td>
                  <Td><b className={out > 0 ? 'text-[#9b1c1c]' : ''}>{fmtPKR(out)}</b>{overdue && <><br /><Badge tone="red">Overdue</Badge></>}</Td>
                  <Td><Badge tone={statusTone(status)}>{status}</Badge></Td>
                  <Td>
                    {!x.archived && <Btn variant="ghost" onClick={() => openEdit(x)}>Edit</Btn>}
                    {!x.archived && <Btn variant="ghost" onClick={() => setConfirm(x)}>Archive</Btn>}
                    {x.archived && <Btn variant="ghost" onClick={() => save({ ...s, farmers: s.farmers.map((y) => y.id === x.id ? { ...y, archived: false } : y) })}>Restore</Btn>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        {list.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No farmers in this list.</p>}
      </Card>
      {showForm && (
        <Modal title={editing ? `Edit ${editing.name}` : 'New Farmer'} onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Village">
                <select className={inputCls} value={f.villageId} onChange={(e) => set('villageId', e.target.value)}>
                  {s.villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </Field>
              <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => set('phone', e.target.value)} required /></Field>
              <Field label="CNIC" hint="Collected at first booking — required before a booking can be made."><input className={inputCls} value={f.cnic} onChange={(e) => set('cnic', e.target.value)} placeholder="36302-XXXXXXX-X" required /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={f.khataAllowed} onChange={(e) => set('khataAllowed', e.target.checked)} /> Khata allowed for this farmer</label>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label={editing ? 'Save changes' : 'Add farmer'} /></div>
          </form>
        </Modal>
      )}
      {confirm && (
        <ConfirmModal title={`Archive ${confirm.name}?`}
          body="The farmer is archived, not deleted — their bookings, work log and payment history stay in the ledger as an archived statement."
          confirmLabel="Yes, archive"
          onConfirm={() => { save({ ...s, farmers: s.farmers.map((x) => x.id === confirm.id ? { ...x, archived: true } : x) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Payments
export function Payments({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [f, setF] = useState({ farmerId: '', date: todayISO(), amount: '', method: 'Cash', note: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const t = seasonTotals(s);
  const owing = s.farmers.filter((x) => !x.archived && farmerOutstanding(s, x.id) > 0);
  const farmer = farmerById(s, f.farmerId);

  const openForm = () => {
    setF({ farmerId: owing[0]?.id || '', date: todayISO(), amount: '', method: 'Cash', note: '' });
    setError('');
    setShowForm(true);
  };

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    const res = recordReceipt(s, { farmerId: f.farmerId, date: f.date, amount: Number(f.amount), method: f.method, note: f.note });
    if (!res.added) { setError(res.error || 'Could not save the receipt.'); setSaving(false); return; }
    save(res.store);
    setSaving(false);
    setShowForm(false);
    setReceipt(res.receipt);
  };

  const rows = [...s.receipts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Billed" value={fmtPKR(t.billed)} sub={`${fmtAcres(t.completedAcres)} ac x ${fmtPKR(s.settings.ratePerAcre)}/ac`} />
        <Stat label="Collected" value={fmtPKR(t.collected)} sub={`${((t.collected / Math.max(t.billed, 1)) * 100).toFixed(0)}% of billed`} tone="green" />
        <Stat label="Outstanding" value={fmtPKR(t.outstanding)} sub={`${owing.length} farmers owe`} tone="red" />
      </div>
      <Card>
        <CardHead title="Payments & Receipts" sub="Cash / bank / JazzCash — partial payments tracked, oldest balance first"
          right={<Btn onClick={openForm}>+ Record Payment</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Farmer</Th><Th>Amount</Th><Th>Method</Th><Th>Balance after</Th><Th></Th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>{fmtDate(r.date)}</Td>
                <Td><b>{farmerById(s, r.farmerId)?.name}</b></Td>
                <Td><b>{fmtPKR(r.amount)}</b></Td>
                <Td><Badge tone={r.method === 'Cash' ? 'green' : 'blue'}>{r.method}</Badge></Td>
                <Td>{fmtPKR(farmerOutstanding(s, r.farmerId))} still owed</Td>
                <Td><Btn variant="ghost" onClick={() => setReceipt(r)}>Receipt</Btn></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Defaulter list" sub="Sorted by amount owed — WhatsApp reminder text is one tap away" />
        <div className="p-4 text-sm">
          {defaulterList(s).map((x) => (
            <p key={x.farmer.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#fef3c7] py-2">
              <span><b>{x.farmer.name}</b> <span className="text-[#a8a29e]">({villageById(s, x.farmer.villageId)?.name})</span> — billed {fmtPKR(x.billed)}, paid {fmtPKR(x.paid)} {x.overdue && <Badge tone="red">Overdue</Badge>}</span>
              <span className="flex items-center gap-2">
                <b className="text-[#9b1c1c]">{fmtPKR(x.outstanding)}</b>
                <a className="rounded-lg border border-[#166534] px-2 py-1 text-xs font-semibold text-[#14532d] hover:bg-[#f0fdf4]" target="_blank" rel="noreferrer"
                  href={whatsappLink(x.farmer.phone, `Assalam-o-Alaikum ${x.farmer.name}, your harvest bill is ${fmtPKR(x.billed)} and ${fmtPKR(x.outstanding)} is still pending. Please pay at your earliest convenience. — ${s.settings.contractorName}, ${s.settings.phone}`)}>
                  WhatsApp reminder
                </a>
              </span>
            </p>
          ))}
          {defaulterList(s).length === 0 && <p className="text-[#a8a29e]">No outstanding payments.</p>}
        </div>
      </Card>
      {showForm && (
        <Modal title="Record Payment" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Farmer" hint={farmer ? `Outstanding: ${fmtPKR(farmerOutstanding(s, farmer.id))}` : ''}>
                <select className={inputCls} value={f.farmerId} onChange={(e) => set('farmerId', e.target.value)} required>
                  {owing.map((x) => <option key={x.id} value={x.id}>{x.name} — owes {fmtPKR(farmerOutstanding(s, x.id))}</option>)}
                </select>
              </Field>
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Amount (Rs)" hint={farmer ? `Cannot be more than the outstanding ${fmtPKR(farmerOutstanding(s, farmer.id))}.` : ''}>
                <input type="number" min="1" className={inputCls} value={f.amount} onChange={(e) => set('amount', e.target.value)} required />
              </Field>
              <Field label="Method">
                <select className={inputCls} value={f.method} onChange={(e) => set('method', e.target.value)}>
                  <option>Cash</option><option>Bank</option><option>JazzCash</option>
                </select>
              </Field>
            </div>
            <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="e.g. advance at booking" /></Field>
            {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record payment" /></div>
          </form>
        </Modal>
      )}
      {receipt && (
        <Modal title="Payment Receipt" onClose={() => setReceipt(null)} wide>
          <PrintArea>
            <div className="p-2 text-sm text-black">
              <h2 className="text-lg font-bold">{s.settings.contractorName}</h2>
              <p>{s.settings.address} · {s.settings.phone}</p>
              <p className="mt-2"><b>Receipt</b> — {fmtDate(receipt.date)}</p>
              <p>Farmer: <b>{farmerById(s, receipt.farmerId)?.name}</b> ({villageById(s, farmerById(s, receipt.farmerId)?.villageId)?.name})</p>
              <p>Amount received: <b>{fmtPKR(receipt.amount)}</b> via {receipt.method}</p>
              <p>Season: {s.settings.season} · Rate {fmtPKR(s.settings.ratePerAcre)}/acre</p>
              <p>Billed to date: {fmtPKR(farmerBilled(s, receipt.farmerId))} · Paid to date: {fmtPKR(farmerPaid(s, receipt.farmerId))} · Balance: {fmtPKR(farmerOutstanding(s, receipt.farmerId))}</p>
              {receipt.note && <p>Note: {receipt.note}</p>}
              <p className="mt-4">Received by: ______________________</p>
            </div>
          </PrintArea>
          <div className="no-print mt-4 flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setReceipt(null)}>Close</Btn>
            <Btn onClick={() => window.print()}>Print receipt</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Crew
export function Crew({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ name: '', role: 'Helper', phone: '', wagePerDay: 1500 });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const today = todayISO();
  const t = seasonTotals(s);

  // Self-marking attendance for today, visible at the top of the page.
  const markToday = (crewId, status) => {
    const id = `at-${crewId}-${today}`;
    const existing = s.attendance.find((a) => a.id === id);
    if (existing) {
      save({ ...s, attendance: s.attendance.map((a) => a.id === id ? { ...a, status, markedBy: 'self' } : a) });
    } else {
      save({ ...s, attendance: [...s.attendance, { id, crewId, date: today, status, markedBy: 'self' }] });
    }
  };

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    if (!f.name.trim()) { setSaving(false); return; }
    save({ ...s, crew: [...s.crew, { id: uid('cr-'), name: f.name.trim(), role: f.role, phone: f.phone.trim(), wagePerDay: Number(f.wagePerDay) || 0 }] });
    setSaving(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <Card className="border-[#bbf7d0] bg-[#f0fdf4]">
        <CardHead title="Today's attendance — crew mark themselves" sub={`Mon 12 Apr 2027 · ${s.crew.length} crew on duty · season total ${fmtPKR(t.crewCost)}`} />
        <div className="space-y-2 p-4">
          {s.crew.map((c) => {
            const row = s.attendance.find((a) => a.crewId === c.id && a.date === today);
            return (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#bbf7d0] bg-white px-3 py-2 text-sm">
                <span><b>{c.name}</b> <span className="text-[#78716c]">({c.role} · {fmtPKR(c.wagePerDay)}/day)</span></span>
                <span className="flex items-center gap-2">
                  {row ? <Badge tone={row.status === 'Present' ? 'green' : 'red'}>{row.status} (marked by {row.markedBy})</Badge> : <Badge tone="amber">Not marked yet</Badge>}
                  <Btn variant="outline" onClick={() => markToday(c.id, 'Present')}>Mark present</Btn>
                  <Btn variant="outline" onClick={() => markToday(c.id, 'Absent')}>Mark absent</Btn>
                </span>
              </div>
            );
          })}
        </div>
      </Card>
      <Card>
        <CardHead title="Season pay sheet" sub="12 working days — driver Rs 2,500/day, helpers Rs 1,500/day each"
          right={<Btn onClick={() => setShowForm(true)}>+ Add Crew Member</Btn>} />
        <TableWrap>
          <thead><tr><Th>Crew</Th><Th>Role</Th><Th>Phone</Th><Th>Days present</Th><Th>Wage/day</Th><Th>Season pay</Th></tr></thead>
          <tbody>
            {s.crew.map((c) => (
              <tr key={c.id}>
                <Td><b>{c.name}</b></Td>
                <Td>{c.role}</Td>
                <Td>{c.phone}</Td>
                <Td>{crewDaysWorked(s, c.id)} / 12 days</Td>
                <Td>{fmtPKR(c.wagePerDay)}</Td>
                <Td><b>{fmtPKR(crewPay(s, c.id))}</b></Td>
              </tr>
            ))}
            <tr><Td colSpan={5}><b>Total crew cost</b></Td><Td><b>{fmtPKR(crewPayTotal(s))}</b></Td></tr>
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Attendance register" sub="Present / absent per crew member per working day" />
        <TableWrap>
          <thead><tr><Th>Date</Th>{s.crew.map((c) => <Th key={c.id}>{c.name}</Th>)}</tr></thead>
          <tbody>
            {['2027-03-30', '2027-03-31', '2027-04-01', '2027-04-02', '2027-04-03', '2027-04-05', '2027-04-06', '2027-04-07', '2027-04-08', '2027-04-09', '2027-04-10', '2027-04-12'].map((d) => (
              <tr key={d}>
                <Td>{fmtDate(d)}{d === today ? ' (today)' : ''}</Td>
                {s.crew.map((c) => {
                  const row = s.attendance.find((a) => a.crewId === c.id && a.date === d);
                  return <Td key={c.id}>{row ? <Badge tone={row.status === 'Present' ? 'green' : 'red'}>{row.status}</Badge> : <span className="text-[#a8a29e]">—</span>}</Td>;
                })}
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      {showForm && (
        <Modal title="Add Crew Member" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role">
                <select className={inputCls} value={f.role} onChange={(e) => set('role', e.target.value)}>
                  <option>Driver</option><option>Helper</option><option>Mechanic</option>
                </select>
              </Field>
              <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
              <Field label="Wage per day (Rs)"><input type="number" min="0" className={inputCls} value={f.wagePerDay} onChange={(e) => set('wagePerDay', e.target.value)} required /></Field>
            </div>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Add crew member" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Diesel
export function Diesel({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ date: todayISO(), litres: 200, rate: 275, supplier: 'PSO Pump, Khanewal Road', paid: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const t = seasonTotals(s);

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    const res = addDieselPurchase(s, { ...f, litres: Number(f.litres), rate: Number(f.rate), paid: Number(f.paid) || 0 });
    if (!res.added) { setError(res.error || 'Could not save the purchase.'); setSaving(false); return; }
    save(res.store);
    setSaving(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Diesel purchased" value={`${t.dieselPurchasedL} L`} sub={fmtPKR(t.dieselPurchasedCost)} />
        <Stat label="Diesel used" value={`${t.dieselUsedL} L`} sub={fmtPKR(t.dieselCostUsed)} />
        <Stat label="Diesel in stock" value={`${t.dieselStockL} L`} sub={`About ${Math.floor(t.dieselStockL / s.settings.dieselPerAcre)} acres of harvesting left`} tone={t.dieselStockL < s.settings.dieselLowLitres ? 'red' : 'green'} />
        <Stat label="Diesel per acre" value={`${s.settings.dieselPerAcre} L`} sub={`${fmtPKR(s.settings.dieselRate)}/L · ${fmtPKR(s.settings.dieselPerAcre * s.settings.dieselRate)} per acre`} />
      </div>
      {t.dieselStockL < s.settings.dieselLowLitres && (
        <Card className="border-[#fbe3e3] bg-[#fef2f2] p-4">
          <p className="text-sm font-semibold text-[#9b1c1c]">Diesel is below the {s.settings.dieselLowLitres} L low-stock threshold — buy diesel before tomorrow&apos;s jobs.</p>
        </Card>
      )}
      <Card>
        <CardHead title="Diesel purchases" sub="Litres + rate + supplier — stock reduces automatically as acres are harvested"
          right={<Btn onClick={() => setShowForm(true)}>+ New Diesel Purchase</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Supplier</Th><Th>Litres</Th><Th>Rate</Th><Th>Amount</Th><Th>Paid</Th><Th>Note</Th></tr></thead>
          <tbody>
            {[...s.dieselPurchases].sort((a, b) => b.date.localeCompare(a.date)).map((d) => (
              <tr key={d.id}>
                <Td>{fmtDate(d.date)}</Td>
                <Td><b>{d.supplier}</b></Td>
                <Td>{d.litres} L</Td>
                <Td>{fmtPKR(d.rate)}/L</Td>
                <Td><b>{fmtPKR(d.amount)}</b></Td>
                <Td>{fmtPKR(d.paid)}</Td>
                <Td>{d.note}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Diesel used per day" sub="From the work log — 4 litres per harvested acre" />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Acres harvested</Th><Th>Diesel used</Th><Th>Cost</Th></tr></thead>
          <tbody>
            {['2027-03-30', '2027-03-31', '2027-04-01', '2027-04-02', '2027-04-03', '2027-04-05', '2027-04-06', '2027-04-07', '2027-04-08', '2027-04-09'].map((d) => {
              const ac = s.workLog.filter((w) => w.date === d).reduce((a, w) => a + w.acres, 0);
              if (ac === 0) return null;
              return (
                <tr key={d}>
                  <Td>{fmtDate(d)}</Td>
                  <Td>{fmtAcres(ac)}</Td>
                  <Td>{ac * s.settings.dieselPerAcre} L</Td>
                  <Td>{fmtPKR(ac * s.settings.dieselPerAcre * s.settings.dieselRate)}</Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      {showForm && (
        <Modal title="New Diesel Purchase" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Litres"><input type="number" min="1" className={inputCls} value={f.litres} onChange={(e) => set('litres', e.target.value)} required /></Field>
              <Field label="Rate per litre (Rs)"><input type="number" min="1" className={inputCls} value={f.rate} onChange={(e) => set('rate', e.target.value)} required /></Field>
              <Field label="Paid now (Rs)" hint={`Total is ${fmtPKR((Number(f.litres) || 0) * (Number(f.rate) || 0))}.`}><input type="number" min="0" className={inputCls} value={f.paid} onChange={(e) => set('paid', e.target.value)} placeholder="0" /></Field>
              <Field label="Supplier"><input className={inputCls} value={f.supplier} onChange={(e) => set('supplier', e.target.value)} /></Field>
              <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
            </div>
            {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record purchase" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Maintenance
export function Maintenance({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [f, setF] = useState({ machineId: 'm1', date: todayISO(), type: 'Service & oil', cost: '', mechanic: '', downtimeHours: 0, note: '' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const t = seasonTotals(s);

  const openAdd = () => {
    setEditing(null);
    setF({ machineId: 'm1', date: todayISO(), type: 'Service & oil', cost: '', mechanic: '', downtimeHours: 0, note: '' });
    setShowForm(true);
  };
  const openEdit = (m) => {
    setEditing(m);
    setF({ machineId: m.machineId, date: m.date, type: m.type, cost: m.cost, mechanic: m.mechanic, downtimeHours: m.downtimeHours, note: m.note || '' });
    setShowForm(true);
  };
  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const cost = Number(f.cost);
    if (!(cost > 0) || !f.date) { setSaving(false); return; }
    const row = { machineId: f.machineId, date: f.date, type: f.type, cost, mechanic: f.mechanic.trim(), downtimeHours: Number(f.downtimeHours) || 0, note: f.note };
    if (editing) {
      save({ ...s, maintenance: s.maintenance.map((m) => m.id === editing.id ? { ...m, ...row } : m) });
    } else {
      save({ ...s, maintenance: [...s.maintenance, { id: uid('mt-'), ...row }] });
    }
    setSaving(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Maintenance total" value={fmtPKR(t.maintenanceCost)} sub="3 repairs this season" />
        <Stat label="Downtime" value={`${t.downtimeHours} hours`} sub="10 Apr breakdown: 3 hours lost" tone="red" />
        <Stat label="Breakdowns" value={String(t.breakdowns)} sub="Cutter belt snapped 10 Apr" />
      </div>
      <Card>
        <CardHead title="Maintenance & Breakdowns" sub="Repairs logged per machine — a breakdown flags the affected bookings for rescheduling"
          right={<Btn onClick={openAdd}>+ Log Maintenance</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Machine</Th><Th>Type</Th><Th>Cost</Th><Th>Mechanic</Th><Th>Downtime</Th><Th>Note</Th><Th></Th></tr></thead>
          <tbody>
            {[...s.maintenance].sort((a, b) => b.date.localeCompare(a.date)).map((m) => (
              <tr key={m.id} className={m.breakdown ? 'bg-[#fef2f2]' : ''}>
                <Td>{fmtDate(m.date)}</Td>
                <Td>{machineById(s, m.machineId)?.name}</Td>
                <Td><b>{m.type}</b>{m.breakdown && <><br /><Badge tone="red">Breakdown</Badge></>}</Td>
                <Td><b>{fmtPKR(m.cost)}</b></Td>
                <Td>{m.mechanic}</Td>
                <Td>{m.downtimeHours} h</Td>
                <Td>{m.note}</Td>
                <Td>
                  <Btn variant="ghost" onClick={() => openEdit(m)}>Edit / Reschedule</Btn>
                  <Btn variant="ghost" onClick={() => setConfirm(m)}>Delete</Btn>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Breakdown effect" sub="10 Apr: the belt snapped at Jalalpur Pirwala — no acres were harvested that day" />
        <div className="p-4 text-sm">
          <p>Jalalpur Pirwala jobs in progress on 10 Apr: <b>Rana Ashfaq</b> (4 ac left) and <b>Chaudhry Naveed</b> (4 ac left) — both are on today&apos;s plan (12 Apr) after the repair.</p>
          <p className="mt-1 text-[#78716c]">A breakdown during a booked day flags the affected bookings here so they can be rescheduled from the Bookings page.</p>
        </div>
      </Card>
      {showForm && (
        <Modal title={editing ? 'Edit / Reschedule Maintenance' : 'Log Maintenance'} onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Machine">
                <select className={inputCls} value={f.machineId} onChange={(e) => set('machineId', e.target.value)}>
                  {s.machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </Field>
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Type">
                <select className={inputCls} value={f.type} onChange={(e) => set('type', e.target.value)}>
                  <option>Cutter-bar blades</option><option>Belts</option><option>Service & oil</option><option>Tyre</option><option>Other</option>
                </select>
              </Field>
              <Field label="Cost (Rs)"><input type="number" min="1" className={inputCls} value={f.cost} onChange={(e) => set('cost', e.target.value)} required /></Field>
              <Field label="Mechanic"><input className={inputCls} value={f.mechanic} onChange={(e) => set('mechanic', e.target.value)} /></Field>
              <Field label="Downtime (hours)"><input type="number" min="0" step="0.5" className={inputCls} value={f.downtimeHours} onChange={(e) => set('downtimeHours', e.target.value)} /></Field>
            </div>
            <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="e.g. cutter belt snapped at Jalalpur Pirwala" /></Field>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label={editing ? 'Save changes' : 'Log maintenance'} /></div>
          </form>
        </Modal>
      )}
      {confirm && (
        <ConfirmModal title="Delete this maintenance row?"
          body={`${confirm.type} — ${fmtPKR(confirm.cost)} on ${fmtDate(confirm.date)} (${confirm.note || 'no note'}). The cost is removed from the season P&L.`}
          confirmLabel="Yes, delete row"
          onConfirm={() => { save({ ...s, maintenance: s.maintenance.filter((m) => m.id !== confirm.id) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Money & P&L
export function PnL({ s }) {
  const t = seasonTotals(s);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Billed revenue" value={fmtPKR(t.billed)} sub={`${fmtAcres(t.completedAcres)} ac x ${fmtPKR(s.settings.ratePerAcre)}/ac`} tone="green" />
        <Stat label="Total costs" value={fmtPKR(t.totalCosts)} sub="Diesel + crew + maintenance + expenses" tone="red" />
        <Stat label="Season profit" value={fmtPKR(t.profit)} sub={`Profit per acre: ${fmtPKR(t.profitPerAcre)}`} tone="green" />
        <Stat label="Outstanding" value={fmtPKR(t.outstanding)} sub={`Collected ${fmtPKR(t.collected)} of ${fmtPKR(t.billed)}`} tone="red" />
      </div>
      <Card>
        <CardHead title="Season P&L — Wheat 2027" sub="Money reconciles: billed = collected + outstanding; diesel purchased = used + in stock" />
        <div className="p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-[#a8a29e]">Revenue</p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Harvesting billed ({fmtAcres(t.completedAcres)} ac x {fmtPKR(s.settings.ratePerAcre)})</span><b>{fmtPKR(t.billed)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Total revenue</span><b>{fmtPKR(t.billed)}</b></p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-[#a8a29e]">Costs</p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Diesel used ({t.dieselUsedL} L x {fmtPKR(s.settings.dieselRate)})</span><b>{fmtPKR(t.dieselCostUsed)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Crew (12 working days)</span><b>{fmtPKR(t.crewCost)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Maintenance</span><b>{fmtPKR(t.maintenanceCost)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Expenses (food + misc)</span><b>{fmtPKR(t.expensesCost)}</b></p>
          <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Total costs</span><b>{fmtPKR(t.totalCosts)}</b></p>
          <p className="flex justify-between py-2 text-base"><span><b>Season profit</b></span><b className="text-[#166534]">{fmtPKR(t.profit)}</b></p>
          <p className="flex justify-between py-1"><span>Profit per harvested acre</span><b>{fmtPKR(t.profitPerAcre)}</b></p>
          <p className="flex justify-between py-1"><span>Profit per booked acre</span><b>{fmtPKR(t.bookedAcres > 0 ? t.profit / t.bookedAcres : 0)}</b></p>
        </div>
      </Card>
      <Card>
        <CardHead title="Profit per village" sub="Billed minus diesel cost, by village (crew + maintenance are season costs, not per village)" />
        <TableWrap>
          <thead><tr><Th>Village</Th><Th>Acres done</Th><Th>Billed</Th><Th>Diesel cost</Th><Th>Village contribution</Th></tr></thead>
          <tbody>
            {[...s.villages].sort((a, b) => a.order - b.order).map((v) => {
              const vt = villageTotals(s, v.id);
              const billed = vt.done * s.settings.ratePerAcre;
              const dieselCost = vt.done * s.settings.dieselPerAcre * s.settings.dieselRate;
              return (
                <tr key={v.id}>
                  <Td><b>{v.name}</b></Td>
                  <Td>{fmtAcres(vt.done)}</Td>
                  <Td>{fmtPKR(billed)}</Td>
                  <Td>{fmtPKR(dieselCost)}</Td>
                  <Td><b>{fmtPKR(billed - dieselCost)}</b></Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Expenses
export function Expenses({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [f, setF] = useState({ date: todayISO(), category: 'Food', amount: '', note: '' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const total = s.expenses.reduce((a, e) => a + e.amount, 0);
  const byCat = {};
  for (const e of s.expenses) byCat[e.category] = (byCat[e.category] || 0) + e.amount;

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const amount = Number(f.amount);
    if (!(amount > 0) || !f.date) { setSaving(false); return; }
    save({ ...s, expenses: [...s.expenses, { id: uid('ex-'), date: f.date, category: f.category, amount, note: f.note }] });
    setSaving(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Expenses" sub={`Season total ${fmtPKR(total)} — included in the season P&L`}
          right={<Btn onClick={() => setShowForm(true)}>+ New Expense</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Category</Th><Th>Amount</Th><Th>Note</Th><Th></Th></tr></thead>
          <tbody>
            {[...s.expenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
              <tr key={e.id}>
                <Td>{fmtDate(e.date)}</Td>
                <Td><Badge tone="brown">{e.category}</Badge></Td>
                <Td><b>{fmtPKR(e.amount)}</b></Td>
                <Td>{e.note}</Td>
                <Td><Btn variant="ghost" onClick={() => setConfirm(e)}>Delete</Btn></Td>
              </tr>
            ))}
            <tr><Td colSpan={2}><b>Total</b></Td><Td><b>{fmtPKR(total)}</b></Td><Td colSpan={2}></Td></tr>
          </tbody>
        </TableWrap>
        <div className="p-4 text-sm">
          {Object.entries(byCat).map(([c, v]) => (
            <p key={c} className="flex justify-between border-b border-[#fef3c7] py-1"><span>{c}</span><b>{fmtPKR(v)}</b></p>
          ))}
        </div>
      </Card>
      {showForm && (
        <Modal title="New Expense" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
              <Field label="Category">
                <select className={inputCls} value={f.category} onChange={(e) => set('category', e.target.value)}>
                  <option>Food</option><option>Transport</option><option>Spare parts</option><option>Rent</option><option>Misc</option>
                </select>
              </Field>
              <Field label="Amount (Rs)"><input type="number" min="1" className={inputCls} value={f.amount} onChange={(e) => set('amount', e.target.value)} required /></Field>
              <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
            </div>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Record expense" /></div>
          </form>
        </Modal>
      )}
      {confirm && (
        <ConfirmModal title="Delete this expense?"
          body={`${confirm.category} — ${fmtPKR(confirm.amount)} on ${fmtDate(confirm.date)} (${confirm.note || 'no note'}).`}
          confirmLabel="Yes, delete expense"
          onConfirm={() => { save({ ...s, expenses: s.expenses.filter((e) => e.id !== confirm.id) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Villages & Route
export function Villages({ s, save }) {
  const move = (id, dir) => {
    const sorted = [...s.villages].sort((a, b) => a.order - b.order);
    const i = sorted.findIndex((v) => v.id === id);
    const j = i + dir;
    if (j < 0 || j >= sorted.length) return;
    const a = sorted[i];
    const b = sorted[j];
    save({ ...s, villages: s.villages.map((v) => v.id === a.id ? { ...v, order: b.order } : v.id === b.id ? { ...v, order: a.order } : v) });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Villages & Route" sub="Route order from base — use the arrows to re-order the route" />
        <TableWrap>
          <thead><tr><Th>Order</Th><Th>Village</Th><Th>Distance</Th><Th>Acres booked</Th><Th>Harvested</Th><Th>Left</Th><Th>Jobs</Th><Th></Th></tr></thead>
          <tbody>
            {[...s.villages].sort((a, b) => a.order - b.order).map((v) => {
              const vt = villageTotals(s, v.id);
              return (
                <tr key={v.id}>
                  <Td><b>{v.order}</b></Td>
                  <Td><b>{v.name}</b><br /><span className="text-xs text-[#a8a29e]">{v.note}</span></Td>
                  <Td>{v.distanceKm} km</Td>
                  <Td>{fmtAcres(vt.booked)}</Td>
                  <Td>{fmtAcres(vt.done)}</Td>
                  <Td><b>{fmtAcres(vt.left)}</b></Td>
                  <Td>{vt.jobs}</Td>
                  <Td>
                    <Btn variant="ghost" onClick={() => move(v.id, -1)}>Up</Btn>
                    <Btn variant="ghost" onClick={() => move(v.id, 1)}>Down</Btn>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Village-wise booking sheet" sub="One-tap sheet per village — farmers, acres, billed, paid, outstanding" />
        <div className="space-y-4 p-4">
          {[...s.villages].sort((a, b) => a.order - b.order).map((v) => {
            const bookings = s.bookings.filter((b) => b.villageId === v.id && !b.cancelled);
            const vt = villageTotals(s, v.id);
            return (
              <div key={v.id}>
                <p className="text-sm font-bold">{v.order}. {v.name} — {fmtAcres(vt.booked)} booked, {fmtAcres(vt.done)} harvested, {fmtAcres(vt.left)} left</p>
                <TableWrap>
                  <thead><tr><Th>Farmer</Th><Th>Date</Th><Th>Acres</Th><Th>Harvested</Th><Th>Status</Th><Th>Billed</Th><Th>Paid</Th><Th>Outstanding</Th></tr></thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <Td><b>{farmerById(s, b.farmerId)?.name}</b></Td>
                        <Td>{fmtDate(b.date)}</Td>
                        <Td>{fmtAcres(b.acres)}</Td>
                        <Td>{fmtAcres(bookingAcresDone(s, b.id))}</Td>
                        <Td><Badge tone={statusTone(bookingStatus(s, b))}>{bookingStatus(s, b)}</Badge></Td>
                        <Td>{fmtPKR(bookingAcresDone(s, b.id) * s.settings.ratePerAcre)}</Td>
                        <Td>{fmtPKR(farmerPaid(s, b.farmerId))}</Td>
                        <Td>{fmtPKR(farmerOutstanding(s, b.farmerId))}</Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Reminders
export function Reminders({ s, save }) {
  const toggle = (id) => save({ ...s, reminders: s.reminders.map((r) => r.id === id ? { ...r, done: !r.done } : r) });
  const pending = s.reminders.filter((r) => !r.done);
  const done = s.reminders.filter((r) => r.done);

  const waText = (r) => {
    const f = r.farmerId ? farmerById(s, r.farmerId) : null;
    if (!f) return r.text;
    if (r.type === 'Payment due' || r.type === 'Payment overdue') {
      return `Assalam-o-Alaikum ${f.name}, your harvest bill is ${fmtPKR(farmerBilled(s, f.id))} and ${fmtPKR(farmerOutstanding(s, f.id))} is still pending. Please pay at your earliest convenience. — ${s.settings.contractorName}, ${s.settings.phone}`;
    }
    if (r.type === 'Booking confirmation') {
      return `Assalam-o-Alaikum ${f.name}, your harvest is booked for tomorrow, 13 Apr 2027 (${villageById(s, f.villageId)?.name}). Please keep the field ready. — ${s.settings.contractorName}`;
    }
    return r.text;
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Reminders" sub={`${pending.length} pending · ${done.length} done — WhatsApp text with real amounts and dates`} />
        <div className="space-y-2 p-4">
          {s.reminders.map((r) => {
            const f = r.farmerId ? farmerById(s, r.farmerId) : null;
            return (
              <div key={r.id} className={`rounded-lg border px-3 py-2 text-sm ${r.done ? 'border-[#e7e5e4] bg-[#f5f5f4] opacity-70' : 'border-[#fde9c8] bg-white'}`}>
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span><Badge tone={r.type === 'Payment overdue' ? 'red' : r.type === 'Diesel low' ? 'amber' : 'blue'}>{r.type}</Badge> <b>{f ? f.name : 'Season'}</b></span>
                  <span className="flex gap-2">
                    {f && <a className="rounded-lg border border-[#166534] px-2 py-1 text-xs font-semibold text-[#14532d] hover:bg-[#f0fdf4]" target="_blank" rel="noreferrer" href={whatsappLink(f.phone, waText(r))}>WhatsApp</a>}
                    <Btn variant="ghost" onClick={() => toggle(r.id)}>{r.done ? 'Reopen' : 'Mark done'}</Btn>
                  </span>
                </p>
                <p className="mt-1 text-[#78716c]">{r.text}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Reports
export function Reports({ s }) {
  const [report, setReport] = useState('village');
  const t = seasonTotals(s);

  const renderReport = () => {
    if (report === 'pnl') {
      return (
        <div>
          <h2 className="text-lg font-bold">{s.settings.contractorName} — Season P&amp;L ({s.settings.season})</h2>
          <p className="text-sm">Prepared 12 Apr 2027 · Rate {fmtPKR(s.settings.ratePerAcre)}/acre</p>
          <table className="mt-3 w-full text-sm">
            <tbody>
              <tr><td className="border-b py-2">Harvesting billed ({fmtAcres(t.completedAcres)} ac)</td><td className="border-b py-2 text-right"><b>{fmtPKR(t.billed)}</b></td></tr>
              <tr><td className="border-b py-2">Diesel used ({t.dieselUsedL} L)</td><td className="border-b py-2 text-right">{fmtPKR(t.dieselCostUsed)}</td></tr>
              <tr><td className="border-b py-2">Crew (12 working days)</td><td className="border-b py-2 text-right">{fmtPKR(t.crewCost)}</td></tr>
              <tr><td className="border-b py-2">Maintenance</td><td className="border-b py-2 text-right">{fmtPKR(t.maintenanceCost)}</td></tr>
              <tr><td className="border-b py-2">Expenses</td><td className="border-b py-2 text-right">{fmtPKR(t.expensesCost)}</td></tr>
              <tr><td className="border-b py-2">Total costs</td><td className="border-b py-2 text-right"><b>{fmtPKR(t.totalCosts)}</b></td></tr>
              <tr><td className="py-2"><b>Season profit</b></td><td className="py-2 text-right"><b>{fmtPKR(t.profit)}</b></td></tr>
              <tr><td className="py-2">Collected / Outstanding</td><td className="py-2 text-right">{fmtPKR(t.collected)} / {fmtPKR(t.outstanding)}</td></tr>
            </tbody>
          </table>
        </div>
      );
    }
    if (report === 'farmer') {
      return (
        <div>
          <h2 className="text-lg font-bold">{s.settings.contractorName} — Farmer Statement ({s.settings.season})</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr><th className="border-b text-left py-2">Farmer</th><th className="border-b text-left py-2">Village</th><th className="border-b text-right py-2">Acres</th><th className="border-b text-right py-2">Billed</th><th className="border-b text-right py-2">Paid</th><th className="border-b text-right py-2">Outstanding</th></tr></thead>
            <tbody>
              {s.farmers.filter((f) => !f.archived).map((f) => (
                <tr key={f.id}>
                  <td className="border-b py-2">{f.name}</td>
                  <td className="border-b py-2">{villageById(s, f.villageId)?.name}</td>
                  <td className="border-b py-2 text-right">{fmtAcres(farmerAcresDone(s, f.id))} / {fmtAcres(farmerAcresBooked(s, f.id))}</td>
                  <td className="border-b py-2 text-right">{fmtPKR(farmerBilled(s, f.id))}</td>
                  <td className="border-b py-2 text-right">{fmtPKR(farmerPaid(s, f.id))}</td>
                  <td className="border-b py-2 text-right"><b>{fmtPKR(farmerOutstanding(s, f.id))}</b></td>
                </tr>
              ))}
              <tr><td colSpan={3} className="py-2"><b>Total</b></td><td className="py-2 text-right"><b>{fmtPKR(t.billed)}</b></td><td className="py-2 text-right"><b>{fmtPKR(t.collected)}</b></td><td className="py-2 text-right"><b>{fmtPKR(t.outstanding)}</b></td></tr>
            </tbody>
          </table>
        </div>
      );
    }
    if (report === 'crew') {
      return (
        <div>
          <h2 className="text-lg font-bold">{s.settings.contractorName} — Crew Pay Sheet ({s.settings.season})</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr><th className="border-b text-left py-2">Crew</th><th className="border-b text-left py-2">Role</th><th className="border-b text-right py-2">Days</th><th className="border-b text-right py-2">Wage/day</th><th className="border-b text-right py-2">Season pay</th></tr></thead>
            <tbody>
              {s.crew.map((c) => (
                <tr key={c.id}>
                  <td className="border-b py-2">{c.name}</td>
                  <td className="border-b py-2">{c.role}</td>
                  <td className="border-b py-2 text-right">{crewDaysWorked(s, c.id)}</td>
                  <td className="border-b py-2 text-right">{fmtPKR(c.wagePerDay)}</td>
                  <td className="border-b py-2 text-right"><b>{fmtPKR(crewPay(s, c.id))}</b></td>
                </tr>
              ))}
              <tr><td colSpan={4} className="py-2"><b>Total</b></td><td className="py-2 text-right"><b>{fmtPKR(crewPayTotal(s))}</b></td></tr>
            </tbody>
          </table>
        </div>
      );
    }
    if (report === 'diesel') {
      return (
        <div>
          <h2 className="text-lg font-bold">{s.settings.contractorName} — Diesel Register ({s.settings.season})</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr><th className="border-b text-left py-2">Date</th><th className="border-b text-left py-2">Supplier</th><th className="border-b text-right py-2">Litres</th><th className="border-b text-right py-2">Rate</th><th className="border-b text-right py-2">Amount</th></tr></thead>
            <tbody>
              {s.dieselPurchases.map((d) => (
                <tr key={d.id}>
                  <td className="border-b py-2">{fmtDate(d.date)}</td>
                  <td className="border-b py-2">{d.supplier}</td>
                  <td className="border-b py-2 text-right">{d.litres} L</td>
                  <td className="border-b py-2 text-right">{fmtPKR(d.rate)}</td>
                  <td className="border-b py-2 text-right">{fmtPKR(d.amount)}</td>
                </tr>
              ))}
              <tr><td colSpan={2} className="py-2"><b>Total purchased</b></td><td className="py-2 text-right"><b>{t.dieselPurchasedL} L</b></td><td></td><td className="py-2 text-right"><b>{fmtPKR(t.dieselPurchasedCost)}</b></td></tr>
              <tr><td colSpan={2} className="py-2">Used ({t.dieselUsedL} L) / In stock ({t.dieselStockL} L)</td><td className="py-2 text-right">{t.dieselUsedL} L</td><td></td><td className="py-2 text-right">{fmtPKR(t.dieselCostUsed)}</td></tr>
            </tbody>
          </table>
        </div>
      );
    }
    if (report === 'maintenance') {
      return (
        <div>
          <h2 className="text-lg font-bold">{s.settings.contractorName} — Maintenance Log ({s.settings.season})</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr><th className="border-b text-left py-2">Date</th><th className="border-b text-left py-2">Type</th><th className="border-b text-left py-2">Mechanic</th><th className="border-b text-right py-2">Cost</th><th className="border-b text-right py-2">Downtime</th></tr></thead>
            <tbody>
              {s.maintenance.map((m) => (
                <tr key={m.id}>
                  <td className="border-b py-2">{fmtDate(m.date)}</td>
                  <td className="border-b py-2">{m.type}</td>
                  <td className="border-b py-2">{m.mechanic}</td>
                  <td className="border-b py-2 text-right">{fmtPKR(m.cost)}</td>
                  <td className="border-b py-2 text-right">{m.downtimeHours} h</td>
                </tr>
              ))}
              <tr><td colSpan={3} className="py-2"><b>Total</b></td><td className="py-2 text-right"><b>{fmtPKR(t.maintenanceCost)}</b></td><td className="py-2 text-right"><b>{t.downtimeHours} h</b></td></tr>
            </tbody>
          </table>
        </div>
      );
    }
    // village booking sheet (default)
    return (
      <div>
        <h2 className="text-lg font-bold">{s.settings.contractorName} — Village-wise Booking Sheet ({s.settings.season})</h2>
        {[...s.villages].sort((a, b) => a.order - b.order).map((v) => {
          const bookings = s.bookings.filter((b) => b.villageId === v.id && !b.cancelled);
          const vt = villageTotals(s, v.id);
          return (
            <div key={v.id} className="mt-3">
              <p className="font-bold">{v.order}. {v.name} — {fmtAcres(vt.booked)} booked, {fmtAcres(vt.done)} harvested, {fmtAcres(vt.left)} left</p>
              <table className="w-full text-sm">
                <thead><tr><th className="border-b text-left py-2">Farmer</th><th className="border-b text-left py-2">Date</th><th className="border-b text-right py-2">Acres</th><th className="border-b text-right py-2">Harvested</th><th className="border-b text-left py-2">Status</th></tr></thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="border-b py-2">{farmerById(s, b.farmerId)?.name}</td>
                      <td className="border-b py-2">{fmtDate(b.date)}</td>
                      <td className="border-b py-2 text-right">{fmtAcres(b.acres)}</td>
                      <td className="border-b py-2 text-right">{fmtAcres(bookingAcresDone(s, b.id))}</td>
                      <td className="border-b py-2">{bookingStatus(s, b)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Reports & Exports" sub="Polished printable tables — pick a report, then print. No raw JSON downloads from Reports."
          right={<div className="no-print flex gap-2">
            <select className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm font-semibold" value={report} onChange={(e) => setReport(e.target.value)}>
              <option value="village">Village booking sheet</option>
              <option value="pnl">Season P&amp;L</option>
              <option value="farmer">Farmer statement</option>
              <option value="crew">Crew pay sheet</option>
              <option value="diesel">Diesel register</option>
              <option value="maintenance">Maintenance log</option>
            </select>
            <Btn onClick={() => window.print()}>Print report</Btn>
          </div>} />
        <div className="p-4">
          <PrintArea>{renderReport()}</PrintArea>
        </div>
      </Card>
    </div>
  );
}
