// Operations views: Dashboard, Season & Machines, Bookings, Daily Plan, Work Log.
import React, { useState } from 'react';
import {
  fmtPKR, fmtAcres, fmtDate, todayISO, addDaysISO,
  farmerById, villageById, machineById, bookingById,
  bookingAcresDone, bookingAcresLeft, bookingStatus, bookingLastWorkDate,
  bookingAcresOnDate, machineLoadOnDate, checkBookingConflict,
  seasonTotals, farmerBilled, farmerPaid, farmerOutstanding, defaulterList,
  villageTotals, todaysJobs, addBooking, addWorkLog, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, statusTone, Field, inputCls, Modal, ConfirmModal, TableWrap, Th, Td } from '../components/ui.jsx';

// Small helper: a form submit button with double-submit protection.
export function SaveBtn({ saving, label = 'Save' }) {
  return <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : label}</Btn>;
}

const Stat = ({ label, value, sub, tone }) => (
  <Card className="p-4">
    <p className="text-xs font-semibold uppercase tracking-wide text-[#a8a29e]">{label}</p>
    <p className={`mt-1 text-xl font-bold ${tone === 'red' ? 'text-[#9b1c1c]' : tone === 'green' ? 'text-[#166534]' : 'text-[#14532d]'}`}>{value}</p>
    {sub && <p className="mt-0.5 text-xs text-[#a8a29e]">{sub}</p>}
  </Card>
);

export const whatsappLink = (phone, text) =>
  `https://wa.me/92${String(phone).replace(/[^0-9]/g, '').slice(1)}?text=${encodeURIComponent(text)}`;

// ---------------------------------------------------------------- Dashboard
export function Dashboard({ s, go, role }) {
  const t = seasonTotals(s);
  const jobs = todaysJobs(s);
  const defs = defaulterList(s);
  const todayTotal = jobs.reduce((a, x) => a + x.left, 0);
  const lowDiesel = t.dieselStockL < s.settings.dieselLowLitres;

  // Operator role: today's jobs only — NO money figures.
  if (role === 'operator') {
    return (
      <div className="space-y-4">
        <Card className="p-5">
          <h2 className="text-lg font-bold">Today — Mon 12 Apr 2027</h2>
          <p className="text-sm text-[#78716c]">Your jobs in route order. Log harvested acres from the Work Log page.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Stat label="Jobs today" value={String(jobs.length)} sub={`${fmtAcres(todayTotal)} acres planned`} />
            <Stat label="Machine capacity" value={`${s.settings.machineCapacityAcresPerDay} ac/day`} sub="New Holland TC 5.90" />
            <Stat label="Diesel needed today" value={`${todayTotal * s.settings.dieselPerAcre} L`} sub={`${s.settings.dieselPerAcre} litres per acre`} />
          </div>
        </Card>
        <Card>
          <CardHead title="Today's jobs — route order" sub="Village order: Jalalpur Pirwala, then Shujabad Road" right={<Btn variant="ghost" onClick={() => go('plan')}>Daily Plan</Btn>} />
          <TableWrap>
            <thead><tr><Th>#</Th><Th>Farmer</Th><Th>Village</Th><Th>Acres left</Th><Th>Diesel needed</Th></tr></thead>
            <tbody>
              {jobs.map((x, i) => (
                <tr key={x.booking.id}>
                  <Td>{i + 1}</Td>
                  <Td><b>{farmerById(s, x.booking.farmerId)?.name}</b></Td>
                  <Td>{villageById(s, x.booking.villageId)?.name}</Td>
                  <Td><b>{fmtAcres(x.left)}</b> of {fmtAcres(x.booking.acres)}</Td>
                  <Td>{x.left * s.settings.dieselPerAcre} L</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          {jobs.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No jobs planned for today.</p>}
        </Card>
        <Card>
          <CardHead title="Log today's work" sub="Record harvested acres, hours and diesel after each job" right={<Btn onClick={() => go('worklog')}>Open Work Log</Btn>} />
          <div className="p-4 text-sm">
            <p>Season so far: <b>{fmtAcres(t.completedAcres)}</b> harvested of {fmtAcres(t.bookedAcres)} booked ({t.progressPct.toFixed(1)}% complete).</p>
            <p className="mt-1 text-[#78716c]">Money figures, farmer balances and settings are hidden for the operator role.</p>
          </div>
        </Card>
      </div>
    );
  }

  const stats = [
    { label: 'Acres booked', value: fmtAcres(t.bookedAcres), sub: `${s.farmers.filter((f) => !f.archived).length} farmers · ${s.villages.length} villages` },
    { label: 'Acres harvested', value: fmtAcres(t.completedAcres), sub: `${t.progressPct.toFixed(1)}% of season · ${fmtAcres(t.remainingAcres)} left`, tone: 'green' },
    { label: 'Billed', value: fmtPKR(t.billed), sub: `${fmtAcres(t.completedAcres)} ac x ${fmtPKR(s.settings.ratePerAcre)}/ac` },
    { label: 'Collected', value: fmtPKR(t.collected), sub: `${((t.collected / Math.max(t.billed, 1)) * 100).toFixed(0)}% of billed`, tone: 'green' },
    { label: 'Outstanding', value: fmtPKR(t.outstanding), sub: `${defs.length} farmers owe`, tone: 'red' },
    { label: 'Diesel stock', value: `${t.dieselStockL} L`, sub: `Used ${t.dieselUsedL} L of ${t.dieselPurchasedL} L purchased`, tone: lowDiesel ? 'red' : undefined },
    { label: 'Season profit', value: fmtPKR(t.profit), sub: `Billed ${fmtPKR(t.billed)} − costs ${fmtPKR(t.totalCosts)}`, tone: 'green' },
    { label: 'Profit per acre', value: fmtPKR(t.profitPerAcre), sub: `On ${fmtAcres(t.completedAcres)} harvested acres` },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((st) => <Stat key={st.label} {...st} />)}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Today — Mon 12 Apr 2027" sub="Jobs in route order, acres left to harvest" right={<Btn variant="ghost" onClick={() => go('plan')}>Daily Plan</Btn>} />
          <div className="p-4 text-sm">
            {jobs.map((x, i) => (
              <p key={x.booking.id} className="flex flex-wrap justify-between gap-2 border-b border-[#fef3c7] py-2">
                <span><b>{i + 1}. {farmerById(s, x.booking.farmerId)?.name}</b> <span className="text-[#a8a29e]">({villageById(s, x.booking.villageId)?.name})</span></span>
                <span className="font-bold">{fmtAcres(x.left)} left</span>
              </p>
            ))}
            <p className="flex justify-between py-2"><span>Total planned today</span><b>{fmtAcres(todayTotal)}</b></p>
            {todayTotal > s.settings.machineCapacityAcresPerDay && (
              <p className="pt-1 text-xs font-semibold text-[#9b1c1c]">{fmtAcres(todayTotal - s.settings.machineCapacityAcresPerDay)} over the {s.settings.machineCapacityAcresPerDay} ac/day capacity — expect spill to tomorrow.</p>
            )}
            <p className="pt-1 text-xs text-[#a8a29e]">Diesel needed today: {todayTotal * s.settings.dieselPerAcre} L · Expected hours: about {(todayTotal * 0.75).toFixed(1)} h</p>
          </div>
        </Card>
        <Card>
          <CardHead title="Top defaulters" sub="Farmers who still owe, largest first" right={<Btn variant="ghost" onClick={() => go('reminders')}>Remind them</Btn>} />
          <div className="p-4 text-sm">
            {defs.slice(0, 6).map((x) => (
              <p key={x.farmer.id} className="flex flex-wrap justify-between gap-2 border-b border-[#fef3c7] py-2">
                <span><b>{x.farmer.name}</b> <span className="text-[#a8a29e]">({x.farmer.phone})</span>{x.overdue && <span> <Badge tone="red">Overdue</Badge></span>}</span>
                <span className="font-bold text-[#9b1c1c]">{fmtPKR(x.outstanding)}</span>
              </p>
            ))}
            {defs.length === 0 && <p className="text-[#a8a29e]">No outstanding payments.</p>}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Diesel & breakdowns" sub="Fuel stock and machine downtime this season" right={<Btn variant="ghost" onClick={() => go('diesel')}>Diesel</Btn>} />
          <div className="p-4 text-sm">
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Diesel purchased</span><b>{t.dieselPurchasedL} L · {fmtPKR(t.dieselPurchasedCost)}</b></p>
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Diesel used</span><b>{t.dieselUsedL} L · {fmtPKR(t.dieselCostUsed)}</b></p>
            <p className="flex justify-between border-b border-[#fef3c7] py-2"><span>Diesel in stock</span><b>{t.dieselStockL} L — about {Math.floor(t.dieselStockL / s.settings.dieselPerAcre)} acres left</b></p>
            <p className="flex justify-between py-2"><span>Breakdowns</span><b>{t.breakdowns} · {t.downtimeHours} hours lost</b></p>
            {lowDiesel && <p className="pt-1 text-xs font-semibold text-[#9b1c1c]">Diesel is below the {s.settings.dieselLowLitres} L low-stock threshold — buy diesel before tomorrow.</p>}
            <p className="pt-1 text-xs text-[#a8a29e]">10 Apr: cutter belt snapped at Jalalpur Pirwala — 3 hours lost, Rs 18,000 repair.</p>
          </div>
        </Card>
        <Card>
          <CardHead title="Season progress by village" sub="Harvested vs booked acres per village" right={<Btn variant="ghost" onClick={() => go('villages')}>Villages</Btn>} />
          <div className="p-4 text-sm">
            {[...s.villages].sort((a, b) => a.order - b.order).map((v) => {
              const vt = villageTotals(s, v.id);
              const pct = vt.booked > 0 ? (vt.done / vt.booked) * 100 : 0;
              return (
                <div key={v.id} className="border-b border-[#fef3c7] py-2">
                  <p className="flex justify-between"><span><b>{v.name}</b></span><span>{fmtAcres(vt.done)} / {fmtAcres(vt.booked)} ({pct.toFixed(0)}%)</span></p>
                  <div className="mt-1 h-2 rounded-full bg-[#fef3c7]"><div className="h-2 rounded-full bg-[#166534]" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Season & Machines
export function Season({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ name: '', type: 'Combine harvester', capacityAcresPerDay: 12, status: 'Working', note: '' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const t = seasonTotals(s);

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    if (!f.name.trim()) { setSaving(false); return; }
    save({ ...s, machines: [...s.machines, { id: uid('m-'), name: f.name.trim(), type: f.type, capacityAcresPerDay: Number(f.capacityAcresPerDay) || 0, status: f.status, note: f.note }] });
    setSaving(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Season" value={s.settings.season} sub={`${fmtDate('2027-03-30')} – ${fmtDate('2027-05-15')}`} />
        <Stat label="Rate per acre" value={fmtPKR(s.settings.ratePerAcre)} sub="Change it in Settings" />
        <Stat label="Machine capacity" value={`${s.settings.machineCapacityAcresPerDay} ac/day`} sub="One machine = one village per day" />
        <Stat label="Diesel per acre" value={`${s.settings.dieselPerAcre} L`} sub={`Diesel rate ${fmtPKR(s.settings.dieselRate)}/L`} />
      </div>
      <Card>
        <CardHead title="Machines" sub="Combine + tractor-trolley — status is set by the owner"
          right={<Btn onClick={() => setShowForm(true)}>+ New Machine</Btn>} />
        <TableWrap>
          <thead><tr><Th>Machine</Th><Th>Type</Th><Th>Capacity</Th><Th>Status</Th><Th>Booked acres</Th><Th>Note</Th><Th></Th></tr></thead>
          <tbody>
            {s.machines.map((m) => {
              const booked = s.bookings.filter((b) => b.machineId === m.id && !b.cancelled).reduce((a, b) => a + b.acres, 0);
              return (
                <tr key={m.id}>
                  <Td><b>{m.name}</b></Td>
                  <Td>{m.type}</Td>
                  <Td>{m.capacityAcresPerDay > 0 ? `${m.capacityAcresPerDay} ac/day` : '—'}</Td>
                  <Td><Badge tone={statusTone(m.status)}>{m.status}</Badge></Td>
                  <Td>{fmtAcres(booked)}</Td>
                  <Td>{m.note}</Td>
                  <Td>
                    <select className="rounded-lg border border-[#e7e5e4] px-2 py-1 text-sm font-semibold" value={m.status}
                      onChange={(e) => save({ ...s, machines: s.machines.map((x) => x.id === m.id ? { ...x, status: e.target.value } : x) })}>
                      <option>Working</option><option>In maintenance</option><option>Idle</option>
                    </select>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardHead title="Season schedule" sub="Acres scheduled per day on the combine — capacity 12 acres/day" />
        <div className="p-4 text-sm">
          {['2027-04-12', '2027-04-13', '2027-04-14', '2027-04-15', '2027-04-16', '2027-04-17'].map((d) => {
            const load = machineLoadOnDate(s, 'm1', d);
            return (
              <p key={d} className="flex justify-between border-b border-[#fef3c7] py-2">
                <span><b>{fmtDate(d)}</b>{d === todayISO() ? ' (today)' : ''}</span>
                <span>{fmtAcres(load)} / {s.settings.machineCapacityAcresPerDay} ac {load > s.settings.machineCapacityAcresPerDay && <Badge tone="red">Over capacity</Badge>}</span>
              </p>
            );
          })}
          <p className="pt-2 text-xs text-[#a8a29e]">Season progress: {fmtAcres(t.completedAcres)} of {fmtAcres(t.bookedAcres)} acres ({t.progressPct.toFixed(1)}%). {fmtAcres(t.remainingAcres)} acres still to harvest.</p>
        </div>
      </Card>
      {showForm && (
        <Modal title="New Machine" onClose={() => setShowForm(false)}>
          <form className="space-y-3" onSubmit={onSave}>
            <Field label="Machine name"><input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. New Holland TC 5.90" required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select className={inputCls} value={f.type} onChange={(e) => set('type', e.target.value)}>
                  <option>Combine harvester</option><option>Tractor-trolley</option><option>Other</option>
                </select>
              </Field>
              <Field label="Capacity (acres/day)"><input type="number" min="0" className={inputCls} value={f.capacityAcresPerDay} onChange={(e) => set('capacityAcresPerDay', e.target.value)} /></Field>
              <Field label="Status">
                <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value)}>
                  <option>Working</option><option>In maintenance</option><option>Idle</option>
                </select>
              </Field>
              <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
            </div>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><SaveBtn saving={saving} label="Add machine" /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Bookings
function BookingForm({ s, save, editing, onClose }) {
  const activeFarmers = s.farmers.filter((f) => !f.archived);
  const [f, setF] = useState(editing ? {
    farmerId: editing.farmerId, acres: editing.acres, date: editing.date,
    machineId: editing.machineId, note: editing.note || '',
  } : {
    farmerId: activeFarmers[0]?.id || '', acres: 10, date: addDaysISO(todayISO(), 1),
    machineId: 'm1', note: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const farmer = farmerById(s, f.farmerId);

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    setInfo('');
    const acres = Number(f.acres);
    if (!farmer) { setError('Choose a farmer.'); setSaving(false); return; }
    if (!farmer.cnic) { setError(`${farmer.name} has no CNIC on file — add the CNIC on the Farmers page before the first booking.`); setSaving(false); return; }
    if (editing) {
      const conflict = checkBookingConflict(s, { machineId: f.machineId, date: f.date, acres, excludeId: editing.id });
      if (!conflict.ok) { setError(conflict.message); setSaving(false); return; }
      save({ ...s, bookings: s.bookings.map((b) => b.id === editing.id ? { ...b, farmerId: f.farmerId, villageId: farmer.villageId, acres, date: f.date, machineId: f.machineId, note: f.note } : b) });
      setSaving(false);
      onClose();
      return;
    }
    const res = addBooking(s, { farmerId: f.farmerId, acres, date: f.date, machineId: f.machineId, note: f.note }, uid('bk-'));
    if (!res.added) { setError(res.error || 'Could not save the booking.'); setSaving(false); return; }
    save(res.store);
    setSaving(false);
    onClose();
  };

  const checkNow = () => {
    const acres = Number(f.acres);
    if (!(acres > 0) || !f.date) { setInfo('Enter acres and a start date first.'); return; }
    const c = checkBookingConflict(s, { machineId: f.machineId, date: f.date, acres, excludeId: editing?.id });
    setInfo(c.message);
    setError(c.ok ? '' : c.message);
  };

  return (
    <Modal title={editing ? 'Edit / Reschedule Booking' : 'New Booking'} onClose={onClose} wide>
      <form className="space-y-3" onSubmit={onSave}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Farmer" hint={farmer ? `${villageById(s, farmer.villageId)?.name} · ${farmer.phone} · CNIC ${farmer.cnic ? 'on file' : 'MISSING'}` : ''}>
            <select className={inputCls} value={f.farmerId} onChange={(e) => set('farmerId', e.target.value)} required>
              {activeFarmers.map((x) => <option key={x.id} value={x.id}>{x.name} — {villageById(s, x.villageId)?.name}</option>)}
            </select>
          </Field>
          <Field label="Machine">
            <select className={inputCls} value={f.machineId} onChange={(e) => set('machineId', e.target.value)}>
              {s.machines.filter((m) => m.type === 'Combine harvester').map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Acres" hint={`At ${fmtPKR(s.settings.ratePerAcre)}/acre, ${Number(f.acres) || 0} acres bills ${fmtPKR((Number(f.acres) || 0) * s.settings.ratePerAcre)} when harvested.`}>
            <input type="number" min="1" className={inputCls} value={f.acres} onChange={(e) => set('acres', e.target.value)} required />
          </Field>
          <Field label="Start date" hint={`Capacity ${s.settings.machineCapacityAcresPerDay} acres/day — a booking over 12 acres spans consecutive days.`}>
            <input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required />
          </Field>
        </div>
        <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="e.g. farmer asked for morning slot" /></Field>
        {info && <p className="rounded-lg bg-[#f0fdf4] px-3 py-2 text-sm font-semibold text-[#166534]">{info}</p>}
        {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
        <div className="flex justify-end gap-2">
          <Btn variant="outline" onClick={checkNow}>Check machine clash</Btn>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <SaveBtn saving={saving} label={editing ? 'Save changes' : 'Add booking'} />
        </div>
      </form>
    </Modal>
  );
}

export function Bookings({ s, save }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [filter, setFilter] = useState('all');

  let rows = [...s.bookings].sort((a, b) => a.date.localeCompare(b.date));
  if (filter !== 'all') rows = rows.filter((b) => bookingStatus(s, b) === filter);

  const counts = {};
  for (const b of s.bookings) counts[bookingStatus(s, b)] = (counts[bookingStatus(s, b)] || 0) + 1;

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Bookings" sub={`14 bookings · ${fmtAcres(seasonTotals(s).bookedAcres)} acres booked · ${fmtAcres(seasonTotals(s).completedAcres)} harvested`}
          right={<Btn onClick={() => { setEditing(null); setShowForm(true); }}>+ New Booking</Btn>} />
        <div className="flex flex-wrap gap-2 px-4 pt-3">
          {['all', 'Booked', 'In progress', 'Done', 'Cancelled'].map((k) => (
            <Btn key={k} variant={filter === k ? 'primary' : 'outline'} onClick={() => setFilter(k)}>
              {k === 'all' ? 'All bookings' : `${k} (${counts[k] || 0})`}
            </Btn>
          ))}
        </div>
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Farmer</Th><Th>Village</Th><Th>Acres</Th><Th>Harvested</Th><Th>Billed</Th><Th>Status</Th><Th></Th></tr></thead>
          <tbody>
            {rows.map((b) => {
              const done = bookingAcresDone(s, b.id);
              const status = bookingStatus(s, b);
              const billed = done * s.settings.ratePerAcre;
              return (
                <tr key={b.id}>
                  <Td>{fmtDate(b.date)}{b.acres > s.settings.machineCapacityAcresPerDay && <><br /><span className="text-xs text-[#a8a29e]">Spans {Math.ceil(b.acres / s.settings.machineCapacityAcresPerDay)} days</span></>}</Td>
                  <Td><b>{farmerById(s, b.farmerId)?.name}</b><br /><span className="text-xs text-[#a8a29e]">{farmerById(s, b.farmerId)?.phone}</span></Td>
                  <Td>{villageById(s, b.villageId)?.name}</Td>
                  <Td><b>{fmtAcres(b.acres)}</b></Td>
                  <Td>{fmtAcres(done)}{done < b.acres && <><br /><span className="text-xs font-semibold text-[#92400e]">{fmtAcres(b.acres - done)} left</span></>}</Td>
                  <Td>{fmtPKR(billed)}</Td>
                  <Td><Badge tone={statusTone(status)}>{status}</Badge>{b.note && <><br /><span className="text-xs text-[#a8a29e]">{b.note}</span></>}</Td>
                  <Td>
                    {!b.cancelled && status !== 'Done' && <Btn variant="ghost" onClick={() => { setEditing(b); setShowForm(true); }}>Edit / Reschedule</Btn>}
                    {!b.cancelled && <Btn variant="ghost" onClick={() => setConfirm(b)}>Cancel</Btn>}
                    {b.cancelled && <Btn variant="ghost" onClick={() => save({ ...s, bookings: s.bookings.map((x) => x.id === b.id ? { ...x, cancelled: false } : x) })}>Restore</Btn>}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        {rows.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No bookings match this filter.</p>}
      </Card>

      {/* Calendar panel: season schedule */}
      <Card>
        <CardHead title="Season calendar" sub="Scheduled acres per day on the combine (capacity 12 acres/day)" />
        <div className="p-4 text-sm">
          {['2027-04-12', '2027-04-13', '2027-04-14', '2027-04-15', '2027-04-16', '2027-04-17'].map((d) => {
            const load = machineLoadOnDate(s, 'm1', d);
            const names = s.bookings.filter((b) => b.machineId === 'm1' && bookingAcresOnDate(s, b, d) > 0)
              .map((b) => `${farmerById(s, b.farmerId)?.name} (${bookingAcresOnDate(s, b, d)} ac)`).join(', ');
            return (
              <p key={d} className="flex flex-wrap justify-between gap-2 border-b border-[#fef3c7] py-2">
                <span><b>{fmtDate(d)}</b>{d === todayISO() ? ' (today)' : ''} — <span className="text-[#78716c]">{names || 'Free'}</span></span>
                <span className="font-bold">{fmtAcres(load)} / {s.settings.machineCapacityAcresPerDay} ac</span>
              </p>
            );
          })}
        </div>
      </Card>
      {showForm && <BookingForm s={s} save={save} editing={editing} onClose={() => { setShowForm(false); setEditing(null); }} />}
      {confirm && (
        <ConfirmModal title={`Cancel the booking for ${farmerById(s, confirm.farmerId)?.name}?`}
          body={`Cancel ${fmtAcres(confirm.acres)} for ${farmerById(s, confirm.farmerId)?.name} (${villageById(s, confirm.villageId)?.name}) from ${fmtDate(confirm.date)}? Harvested acres already logged stay in the work log; the booking is marked Cancelled, not deleted.`}
          confirmLabel="Yes, cancel booking"
          onConfirm={() => { save({ ...s, bookings: s.bookings.map((x) => x.id === confirm.id ? { ...x, cancelled: true } : x) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Daily Plan
export function DailyPlan({ s, go }) {
  const jobs = todaysJobs(s);
  const total = jobs.reduce((a, x) => a + x.left, 0);
  const dieselNeed = total * s.settings.dieselPerAcre;
  const hoursEst = total * 0.75;
  const t = seasonTotals(s);
  const over = total > s.settings.machineCapacityAcresPerDay;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Jobs today" value={String(jobs.length)} sub="Mon 12 Apr 2027" />
        <Stat label="Acres planned" value={fmtAcres(total)} sub={`Capacity ${s.settings.machineCapacityAcresPerDay} ac/day`} tone={over ? 'red' : undefined} />
        <Stat label="Diesel needed" value={`${dieselNeed} L`} sub={`In stock: ${t.dieselStockL} L`} tone={dieselNeed > t.dieselStockL ? 'red' : undefined} />
        <Stat label="Expected hours" value={`${hoursEst.toFixed(1)} h`} sub="About 0.75 h per acre" />
      </div>
      {over && (
        <Card className="border-[#fbe3e3] bg-[#fef2f2] p-4">
          <p className="text-sm font-semibold text-[#9b1c1c]">Over capacity: {fmtAcres(total)} planned vs {s.settings.machineCapacityAcresPerDay} acres/day — {fmtAcres(total - s.settings.machineCapacityAcresPerDay)} will spill to tomorrow unless the day runs long.</p>
        </Card>
      )}
      <Card>
        <CardHead title="Today's route — village order" sub="Jalalpur Pirwala first (22 km), then Shujabad Road (18 km)" right={<Btn onClick={() => go('worklog')}>Log harvested acres</Btn>} />
        <TableWrap>
          <thead><tr><Th>Stop</Th><Th>Farmer</Th><Th>Village</Th><Th>Acres left</Th><Th>Expected hours</Th><Th>Diesel</Th><Th>Status</Th></tr></thead>
          <tbody>
            {jobs.map((x, i) => (
              <tr key={x.booking.id}>
                <Td><b>{i + 1}</b></Td>
                <Td><b>{farmerById(s, x.booking.farmerId)?.name}</b><br /><span className="text-xs text-[#a8a29e]">{farmerById(s, x.booking.farmerId)?.phone}</span></Td>
                <Td>{villageById(s, x.booking.villageId)?.name}<br /><span className="text-xs text-[#a8a29e]">{villageById(s, x.booking.villageId)?.distanceKm} km from base</span></Td>
                <Td><b>{fmtAcres(x.left)}</b> of {fmtAcres(x.booking.acres)}</Td>
                <Td>{(x.left * 0.75).toFixed(1)} h</Td>
                <Td>{x.left * s.settings.dieselPerAcre} L</Td>
                <Td><Badge tone={statusTone(x.status)}>{x.status}</Badge></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        {jobs.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No jobs planned for today.</p>}
      </Card>
      <Card>
        <CardHead title="Rest of the week" sub="Booked jobs after today, in route order" />
        <div className="p-4 text-sm">
          {s.bookings.filter((b) => !b.cancelled && bookingStatus(s, b) === 'Booked').sort((a, b) => a.date.localeCompare(b.date)).map((b) => (
            <p key={b.id} className="flex flex-wrap justify-between gap-2 border-b border-[#fef3c7] py-2">
              <span><b>{fmtDate(b.date)}</b> — {farmerById(s, b.farmerId)?.name} <span className="text-[#a8a29e]">({villageById(s, b.villageId)?.name})</span></span>
              <span className="font-bold">{fmtAcres(b.acres)}</span>
            </p>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Work Log
export function WorkLog({ s, save, role }) {
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const openBookings = s.bookings.filter((b) => !b.cancelled && bookingAcresLeft(s, b) > 0);
  const rows = [...s.workLog].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const t = seasonTotals(s);

  return (
    <div className="space-y-4">
      <Card>
        <CardHead title="Daily Work Log" sub={`${fmtAcres(t.completedAcres)} acres harvested so far · ${t.hoursRun} hours run · ${t.dieselUsedL} L diesel used`}
          right={<Btn onClick={() => setShowForm(true)}>+ Log Work</Btn>} />
        <TableWrap>
          <thead><tr><Th>Date</Th><Th>Farmer</Th><Th>Acres</Th><Th>Hours</Th><Th>Diesel</Th><Th>Note</Th><Th></Th></tr></thead>
          <tbody>
            {rows.map((w) => (
              <tr key={w.id} className={w.breakdown ? 'bg-[#fef2f2]' : ''}>
                <Td>{fmtDate(w.date)}</Td>
                <Td>{w.breakdown ? <b>Breakdown</b> : <b>{farmerById(s, bookingById(s, w.bookingId)?.farmerId)?.name}</b>}</Td>
                <Td>{w.breakdown ? '—' : fmtAcres(w.acres)}</Td>
                <Td>{w.hours} h</Td>
                <Td>{w.dieselLitres} L</Td>
                <Td>{w.note}{w.breakdown && <><br /><Badge tone="red">Breakdown</Badge></>}</Td>
                <Td>
                  {!w.breakdown && role === 'owner' && <Btn variant="ghost" onClick={() => setConfirm(w)}>Delete</Btn>}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        {rows.length === 0 && <p className="p-4 text-sm text-[#a8a29e]">No work logged yet.</p>}
      </Card>
      <Card>
        <CardHead title="Harvested per farmer" sub="Running completed acres per farmer" />
        <div className="p-4 text-sm">
          {s.farmers.filter((f) => farmerAcresDone(s, f.id) > 0).map((f) => {
            const done = farmerAcresDone(s, f.id);
            const booked = s.bookings.filter((b) => b.farmerId === f.id && !b.cancelled).reduce((a, b) => a + b.acres, 0);
            const pct = booked > 0 ? (done / booked) * 100 : 0;
            return (
              <div key={f.id} className="border-b border-[#fef3c7] py-2">
                <p className="flex justify-between"><span><b>{f.name}</b> <span className="text-[#a8a29e]">({villageById(s, f.villageId)?.name})</span></span><span>{fmtAcres(done)} / {fmtAcres(booked)}</span></p>
                <div className="mt-1 h-2 rounded-full bg-[#fef3c7]"><div className="h-2 rounded-full bg-[#166534]" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      </Card>
      {showForm && <WorkLogForm s={s} save={save} openBookings={openBookings} onClose={() => setShowForm(false)} />}
      {confirm && (
        <ConfirmModal title="Delete this work log row?"
          body={`Delete the ${fmtAcres(confirm.acres)} log row for ${farmerById(s, bookingById(s, confirm.bookingId)?.farmerId)?.name} on ${fmtDate(confirm.date)}? The acres return to the booking's remaining total.`}
          confirmLabel="Yes, delete row"
          onConfirm={() => { save({ ...s, workLog: s.workLog.filter((x) => x.id !== confirm.id) }); setConfirm(null); }}
          onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}

function WorkLogForm({ s, save, openBookings, onClose }) {
  const [f, setF] = useState({
    bookingId: openBookings[0]?.id || '', date: todayISO(), acres: 4, hours: 3, note: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const booking = bookingById(s, f.bookingId);
  const left = booking ? bookingAcresLeft(s, booking) : 0;
  const dieselNeed = (Number(f.acres) || 0) * s.settings.dieselPerAcre;
  const t = seasonTotals(s);

  const onSave = (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    setWarning('');
    const res = addWorkLog(s, { bookingId: f.bookingId, date: f.date, acres: Number(f.acres), hours: Number(f.hours), note: f.note });
    if (!res.added) { setError(res.error || 'Could not save the log row.'); setSaving(false); return; }
    if (res.warning) setWarning(res.warning);
    save(res.store);
    setSaving(false);
    if (!res.warning) onClose();
  };

  return (
    <Modal title="Log Harvested Work" onClose={onClose}>
      <form className="space-y-3" onSubmit={onSave}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Booking" hint={booking ? `${fmtAcres(left)} left on this booking` : ''}>
            <select className={inputCls} value={f.bookingId} onChange={(e) => set('bookingId', e.target.value)} required>
              {openBookings.map((b) => (
                <option key={b.id} value={b.id}>{farmerById(s, b.farmerId)?.name} — {fmtAcres(bookingAcresLeft(s, b))} left ({villageById(s, b.villageId)?.name})</option>
              ))}
            </select>
          </Field>
          <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
          <Field label="Acres harvested" hint={`Diesel used: ${dieselNeed} L at ${s.settings.dieselPerAcre} L/acre. Stock: ${t.dieselStockL} L.`}>
            <input type="number" min="0.5" step="0.5" className={inputCls} value={f.acres} onChange={(e) => set('acres', e.target.value)} required />
          </Field>
          <Field label="Hours run"><input type="number" min="0" step="0.5" className={inputCls} value={f.hours} onChange={(e) => set('hours', e.target.value)} required /></Field>
        </div>
        <Field label="Note / breakdown"><input className={inputCls} value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="e.g. cutter belt snapped, field was wet" /></Field>
        {dieselNeed > t.dieselStockL && <p className="rounded-lg bg-[#fef3c7] px-3 py-2 text-sm font-semibold text-[#92400e]">Diesel warning: this log needs {dieselNeed} L but only {t.dieselStockL} L are in stock — buy diesel before the next job.</p>}
        {warning && <p className="rounded-lg bg-[#fef3c7] px-3 py-2 text-sm font-semibold text-[#92400e]">{warning}</p>}
        {error && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{error}</p>}
        <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={onClose}>Cancel</Btn><SaveBtn saving={saving} label="Log work" /></div>
      </form>
    </Modal>
  );
}
