import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarX2, Users } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { FACILITY_TYPES, fmtDay, todayStr } from '../lib/constants';
import { EASE, spring, stagger, rise } from '../lib/motion';
import { Alert, Chips, Empty, Field, Modal, PageHeader, PageLoader, Skeleton, Spinner } from '../components/ui';

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** The day as a strip: booked slots as blocks, your pick as an outline. */
function DaySchedule({ facility, bookings, pending }) {
  const open = toMin(facility.openTime);
  const close = toMin(facility.closeTime);
  const span = close - open;
  const pct = (t) => `${Math.min(100, Math.max(0, ((toMin(t) - open) / span) * 100))}%`;
  const hours = [];
  for (let m = Math.ceil(open / 60) * 60; m <= close; m += 120) hours.push(m);
  const valid = pending.start && pending.end && pending.start < pending.end;
  const clash = valid && bookings.some((b) => pending.start < b.end && b.start < pending.end);

  return (
    <div>
      <div className="relative h-11 overflow-hidden rounded-[10px] border border-line bg-raised">
        {bookings.map((b) => (
          <motion.div
            key={b._id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-y-0 flex items-center overflow-hidden border-x border-surface bg-line-strong px-1.5"
            style={{ left: pct(b.start), width: `calc(${pct(b.end)} - ${pct(b.start)})` }}
            title={`${b.start}–${b.end} · ${b.purpose}`}
          >
            <span className="mono truncate text-[10px] text-secondary">{b.start}</span>
          </motion.div>
        ))}
        {valid && (
          <motion.div
            layout
            transition={spring}
            className={`absolute inset-y-1 rounded-md border-2 ${clash ? 'border-danger bg-danger-soft' : 'border-accent bg-accent-soft'}`}
            style={{ left: pct(pending.start), width: `calc(${pct(pending.end)} - ${pct(pending.start)})` }}
          />
        )}
      </div>
      <div className="relative mt-1.5 h-4">
        {hours.map((m) => (
          <span key={m} className="mono absolute -translate-x-1/2 text-[10px] text-muted" style={{ left: `${((m - open) / span) * 100}%` }}>
            {String(Math.floor(m / 60)).padStart(2, '0')}
          </span>
        ))}
      </div>
      <p className={`mt-2 text-xs ${clash ? 'text-danger' : 'text-muted'}`}>
        {clash ? 'That time overlaps a booking' : `${bookings.length} booking${bookings.length === 1 ? '' : 's'} that day`}
      </p>
    </div>
  );
}

function BookingForm({ facility, onBooked }) {
  const [date, setDate] = useState(todayStr(1));
  const [schedule, setSchedule] = useState(null);
  const [form, setForm] = useState({ start: '10:00', end: '11:00', purpose: '' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const loadSchedule = useCallback(() => {
    setSchedule(null);
    api.get(`/facilities/${facility._id}/schedule?date=${date}`).then((r) => setSchedule(r.data.bookings));
  }, [facility._id, date]);
  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setOk('');
    try {
      await api.post('/bookings', { facility: facility._id, date, ...form });
      setOk(`Booked for ${fmtDay(date)}, ${form.start}–${form.end}`);
      setForm({ ...form, purpose: '' });
      loadSchedule();
      onBooked();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-[13px] text-secondary">
        {FACILITY_TYPES[facility.type]} · {facility.location} · {facility.capacity} people · open {facility.openTime}–{facility.closeTime}
      </p>
      <Field label="Date">
        <input className="input" type="date" min={todayStr()} value={date} onChange={(e) => setDate(e.target.value)} required />
      </Field>
      {schedule ? <DaySchedule facility={facility} bookings={schedule} pending={form} /> : <Skeleton className="h-[78px]" />}
      <div className="grid grid-cols-2 gap-3">
        <Field label="From">
          <input className="input mono" type="time" step="900" min={facility.openTime} max={facility.closeTime} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} required />
        </Field>
        <Field label="To">
          <input className="input mono" type="time" step="900" min={facility.openTime} max={facility.closeTime} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} required />
        </Field>
      </div>
      <Field label="Purpose">
        <input className="input" maxLength={200} placeholder="DBMS practical, MCA semester 1" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required />
      </Field>
      <Alert>{error}</Alert>
      <Alert kind="ok">{ok}</Alert>
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? <Spinner className="border-white/30 border-t-white" /> : 'Confirm booking'}
      </button>
    </form>
  );
}

function BookingRow({ b, onCancel, showUser }) {
  const past = b.date < todayStr();
  return (
    <motion.li variants={rise} className="grid grid-cols-[56px_1fr_auto] items-center gap-4 px-5 py-3.5">
      <span className="mono text-xs text-muted">{fmtDay(b.date)}</span>
      <span className="min-w-0">
        <span className="block truncate text-sm text-primary">
          {b.facility?.name} <span className="mono text-xs text-secondary">{b.start}–{b.end}</span>
        </span>
        <span className="block truncate text-[13px] text-secondary">
          {b.purpose}
          {showUser && b.bookedBy && ` · ${b.bookedBy.name}`}
        </span>
      </span>
      {b.status === 'cancelled' ? (
        <span className="text-[13px] text-muted">Cancelled</span>
      ) : past ? (
        <span className="text-[13px] text-muted">Done</span>
      ) : (
        <button className="btn-ghost h-8 text-[13px]" onClick={() => onCancel(b)}>
          Cancel
        </button>
      )}
    </motion.li>
  );
}

export default function Bookings() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [facilities, setFacilities] = useState(null);
  const [type, setType] = useState('');
  const [selected, setSelected] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [confirm, setConfirm] = useState(null);

  const loadBookings = useCallback(() => {
    api.get(isAdmin ? '/bookings' : '/bookings/my').then((r) => setBookings(r.data));
  }, [isAdmin]);

  useEffect(() => {
    api.get('/facilities').then((r) => setFacilities(r.data));
    loadBookings();
  }, [loadBookings]);

  const cancel = async () => {
    try {
      await api.patch(`/bookings/${confirm._id}/cancel`);
      setConfirm(null);
      loadBookings();
    } catch (err) {
      alert(errMsg(err));
    }
  };

  if (!facilities) return <PageLoader />;
  const shown = facilities.filter((f) => !type || f.type === type);

  return (
    <div>
      <PageHeader title="Bookings" subtitle="Labs, seminar halls and courts by time slot. Two bookings can never overlap" />

      {!isAdmin && (
        <div className="mb-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div>
            <div className="mb-4">
              <Chips value={type} onChange={setType} options={[['', 'All'], ...Object.entries(FACILITY_TYPES)]} />
            </div>
            <motion.div layout className="grid gap-3 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {shown.map((f) => {
                  const on = selected?._id === f._id;
                  return (
                    <motion.button
                      layout
                      key={f._id}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      onClick={() => setSelected(f)}
                      aria-pressed={on}
                      className={`card p-5 text-left transition-colors duration-150 ${on ? 'border-primary' : 'hover:border-line-strong'}`}
                    >
                      <p className="text-xs text-muted">{FACILITY_TYPES[f.type]}</p>
                      <p className="mt-1 text-[15px] text-primary">{f.name}</p>
                      <p className="text-[13px] text-secondary">{f.location}</p>
                      <p className="mono mt-4 flex items-center gap-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Users size={12} strokeWidth={1.5} /> {f.capacity}
                        </span>
                        <span>
                          {f.openTime}–{f.closeTime}
                        </span>
                      </p>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
          <div>
            <div className="card p-6 lg:sticky lg:top-20">
              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.div key={selected._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: EASE }}>
                    <h2 className="mb-1 text-lg">{selected.name}</h2>
                    <BookingForm facility={selected} onBooked={loadBookings} />
                  </motion.div>
                ) : (
                  <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-16 text-center text-sm text-muted">
                    Pick a room to see its free times
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      <h2 className="mb-3 text-[15px]">{isAdmin ? 'All bookings' : 'My bookings'}</h2>
      {bookings.length === 0 ? (
        <Empty icon={CalendarX2} title="No bookings yet" hint={isAdmin ? 'Bookings by students and faculty will show here' : 'Pick a room above to make your first booking'} />
      ) : (
        <motion.ul className="card divide-y divide-line" variants={stagger} initial="initial" animate="animate">
          {bookings.map((b) => (
            <BookingRow key={b._id} b={b} onCancel={setConfirm} showUser={isAdmin} />
          ))}
        </motion.ul>
      )}

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Cancel this booking">
        {confirm && (
          <div className="space-y-6">
            <p className="text-sm text-secondary">
              {confirm.facility?.name}, {fmtDay(confirm.date)}, {confirm.start}–{confirm.end}. The slot opens up for others straight away.
            </p>
            <div className="flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setConfirm(null)}>
                Keep it
              </button>
              <button className="btn-danger" onClick={cancel}>
                Cancel booking
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
