import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CalendarDays, CupSoda, FlaskConical, Headphones, KeyRound, Presentation } from 'lucide-react';
import { withSound } from '../../lib/sound';
import { EASE, useReducedMotion } from '../../lib/motion';

/* Shared landing blocks: the split section heading, the bento card and the three live demos. */

export function SectionHead({ title, lead, to, linkText }) {
  return (
    <div className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
      <h2 className="font-display text-[clamp(36px,4.4vw,72px)] leading-[1.02] lg:col-span-7">{title}</h2>
      <div className="lg:col-span-4 lg:col-start-9">
        {lead && <p className="text-[16px] leading-[26px] text-secondary">{lead}</p>}
        {to && (
        <Link to={to} className="group mt-4 inline-flex items-center gap-1.5 text-sm text-primary" {...withSound}>
          <span className="link-draw">{linkText}</span>
          <ArrowUpRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ booking demo */

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const ROOMS = [
  {
    name: 'Computer Lab 1', where: 'Block A, 2nd floor', info: '60 seats', Icon: FlaskConical,
    booked: [[10, 12, 'DBMS practical', 'Faculty Demo'], [15, 16, 'Project group', 'Aisha Khan']],
  },
  {
    name: 'Seminar Hall', where: 'Block C, ground floor', info: '150 seats', Icon: Presentation,
    booked: [[9, 11, 'Placement talk', 'Training cell'], [14, 16, 'Guest lecture', 'Dr. Rajesh Verma']],
  },
  {
    name: 'Badminton Court', where: 'Sports Complex', info: '4 players', Icon: CalendarDays,
    booked: [[8, 9, 'Practice', 'Rohan Mehta'], [17, 19, 'Inter-hostel match', 'Sports office']],
  },
];
const hh = (h) => `${String(h).padStart(2, '0')}:00`;

export function BookingDemo() {
  const [room, setRoom] = useState(0);
  const [hour, setHour] = useState(13);
  const [done, setDone] = useState(false);
  const r = ROOMS[room];
  const taken = (h) => r.booked.some(([s, e]) => h >= s && h < e);
  const pickRoom = (i) => {
    setRoom(i);
    setDone(false);
    const free = HOURS.find((h) => h >= 13 && !ROOMS[i].booked.some(([s, e]) => h >= s && h < e));
    setHour(free ?? null);
  };

  return (
    <div className="grid min-w-0 overflow-hidden rounded-[16px] border border-line bg-body md:grid-cols-[230px_minmax(0,1fr)]">
      <ul className="divide-y divide-line border-line md:border-r">
        {ROOMS.map((x, i) => (
          <li key={x.name}>
            <button
              type="button"
              onClick={() => pickRoom(i)}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors ${room === i ? 'bg-accent-soft' : 'hover:bg-raised'}`}
              {...withSound}
            >
              <span className="hv-pop grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-line bg-surface text-accent" style={{ '--d': `${i * 80}ms` }}>
                <x.Icon size={17} strokeWidth={1.6} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] text-primary">{x.name}</span>
                <span className="block truncate text-[12px] text-secondary">{x.where}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="min-w-0 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[15px] text-primary">{r.name}</p>
          <p className="mono text-[11px] text-muted">Tue 24 Nov · {r.info}</p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <div className="grid min-w-[480px] gap-1" style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gridTemplateRows: '52px' }}>
            {HOURS.map((h, i) => {
              const busy = taken(h);
              const on = hour === h;
              return (
                <button
                  key={h}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setHour(h);
                    setDone(false);
                  }}
                  style={{ gridColumn: i + 1, gridRow: 1 }}
                  aria-label={`${hh(h)}${busy ? ', booked' : ''}`}
                  className={`mono rounded-[8px] border text-[11px] transition-colors ${on ? 'hv-glow border-accent bg-accent-soft text-primary' : 'border-line bg-surface text-muted hover:border-line-strong'} disabled:cursor-not-allowed`}
                >
                  {String(h).padStart(2, '0')}
                </button>
              );
            })}
            {r.booked.map(([s0, e]) => (
              <div
                key={s0}
                style={{
                  gridColumn: `${s0 - 7} / ${e - 7}`,
                  gridRow: 1,
                  background: 'repeating-linear-gradient(135deg, var(--c-raised) 0 6px, var(--c-sunken) 6px 12px)',
                  backgroundSize: '17px 17px',
                }}
                className="hv-stripe pointer-events-none z-10 grid place-items-center rounded-[8px] border border-line-strong"
              >
                <span className="mono text-[10px] text-secondary">{String(s0).padStart(2, '0')}–{String(e).padStart(2, '0')}</span>
              </div>
            ))}
          </div>
        </div>

        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {r.booked.map(([s0, e, what, who]) => (
            <li key={what} className="flex items-baseline gap-2 text-[12px]">
              <span className="mono shrink-0 text-muted">{hh(s0)}–{hh(e)}</span>
              <span className="truncate text-primary">{what}</span>
              <span className="truncate text-secondary">{who}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-surface px-4 py-3">
          <p className="text-[13px] text-secondary">
            {done ? (
              <span className="text-success">Booked. It is on your dashboard, and the slot is now closed to others.</span>
            ) : hour ? (
              <>
                <span className="text-primary">{hh(hour)} to {hh(hour + 1)}</span> is free. The server checks it again before saving.
              </>
            ) : (
              'Pick a free hour'
            )}
          </p>
          <button type="button" disabled={!hour || done} onClick={() => setDone(true)} className="btn-primary hv-shine h-9 text-[13px]" {...withSound}>
            {done ? 'Booked' : 'Book this hour'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ lost and found demo */

const FOUND = [
  { name: 'Black Milton water bottle', where: 'Badminton court benches', when: '2h ago', Icon: CupSoda, tone: 'var(--c-accent-soft)', open: true },
  { name: 'Room key on a blue tag', where: 'Central Library, 1st floor', when: 'Yesterday', Icon: KeyRound, tone: 'var(--c-sun-soft)', open: true },
  { name: 'Grey earphones case', where: 'Mess 2, table near the door', when: '3 days ago', Icon: Headphones, tone: 'var(--c-brick-soft)', open: false },
];

export function LostDemo() {
  const [pick, setPick] = useState(0);
  const [sent, setSent] = useState(false);
  const item = FOUND[pick];
  return (
    <div className="space-y-3">
      <ul className="divide-y divide-line overflow-hidden rounded-[16px] border border-line bg-body">
        {FOUND.map((f, i) => (
          <li key={f.name}>
            <button
              type="button"
              onClick={() => {
                setPick(i);
                setSent(false);
              }}
              className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors ${pick === i ? 'bg-surface' : 'hover:bg-raised'}`}
              {...withSound}
            >
              <span className="hv-bob grid h-11 w-11 shrink-0 place-items-center rounded-[12px] text-primary" style={{ background: f.tone, '--d': `${i * 150}ms` }}>
                <f.Icon size={19} strokeWidth={1.6} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] text-primary">{f.name}</span>
                <span className="block truncate text-[12px] text-secondary">{f.where} · {f.when}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${f.open ? 'bg-accent-soft text-accent' : 'bg-raised text-muted'}`}>{f.open ? 'Open' : 'Claimed'}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="rounded-[16px] border border-line bg-body p-4">
        {item.open ? (
          <>
            <p className="text-[13px] text-secondary">Claim the {item.name.toLowerCase()}</p>
            <p className="mt-3 text-[12px] text-muted">How do you know it is yours</p>
            <div className="mt-1.5 rounded-[10px] border border-line bg-surface px-3 py-2.5 text-[13px] text-primary">
              <span className="hv-caret">{pick === 0 ? 'Green tape round the middle, my name on the base' : 'Blue tag says B-214, two keys on the ring'}</span>
            </div>
            <button type="button" disabled={sent} onClick={() => setSent(true)} className="btn-primary hv-shine mt-3 h-9 w-full text-[13px]" {...withSound}>
              {sent ? 'Claim sent to the finder' : 'Send claim'}
            </button>
          </>
        ) : (
          <p className="text-[13px] text-secondary">Claimed by its owner and marked returned. One claim per person, checked by the finder.</p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ notifications demo */

const CHAIN = [
  { who: 'Priya', role: 'Admin', event: 'Jatin raised a request', title: 'New request to assign', body: 'Fan not working in Room 214, Boys Hostel B. High priority.', time: '08:52', email: false },
  { who: 'Ravi', role: 'Service team', event: 'Priya assigned it', title: 'Request assigned to you', body: 'C360-4F2A1, due in 24 hours. Open the ticket to start.', time: '09:20', email: true },
  { who: 'Jatin', role: 'Student', event: 'Ravi started work', title: 'Work started on your request', body: 'Ravi Kumar: regulator ordered from the store.', time: '10:05', email: false },
  { who: 'Jatin', role: 'Student', event: 'Ravi marked it resolved', title: 'Resolved. Confirm and rate it', body: 'Regulator replaced. Close it, or reopen it if the fan still fails.', time: '11:40', email: false },
];

export function AlertsDemo() {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduced) return undefined;
    const id = setInterval(() => setStep((n) => (n + 1) % CHAIN.length), 3000);
    return () => clearInterval(id);
  }, [reduced, run]);
  const c = CHAIN[step];

  return (
    <div className="rounded-[16px] border border-line bg-body p-5" onMouseEnter={() => {
        setStep(0);
        setRun((n) => n + 1);
      }}>
      <ol className="relative grid grid-cols-4">
        <span className="absolute left-[12.5%] right-[12.5%] top-[19px] h-0.5 rounded-full bg-line-strong" aria-hidden="true" />
        <motion.span
          className="absolute left-[12.5%] top-[19px] h-0.5 rounded-full bg-accent"
          animate={{ width: `${(step / (CHAIN.length - 1)) * 75}%` }}
          transition={{ duration: 0.5, ease: EASE }}
          aria-hidden="true"
        />
        {CHAIN.map((x, i) => (
          <li key={x.event} className="relative flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-label={`${x.event}: alert to ${x.who}`}
              aria-current={step === i ? 'step' : undefined}
              style={{ '--d': `${i * 90}ms` }}
              className={`hv-pop relative z-10 grid h-10 w-10 place-items-center rounded-full border-2 text-[13px] transition-colors ${i <= step ? 'border-accent bg-surface text-primary' : 'border-line-strong bg-surface text-muted'}`}
            >
              {x.who[0]}
              {step === i && !reduced && <span className="absolute inset-[-6px] animate-ping rounded-full border border-accent opacity-40" />}
            </button>
            <span className="mt-2 text-[12px] text-primary">{x.who}</span>
            <span className="text-[11px] text-muted">{x.role}</span>
          </li>
        ))}
      </ol>

      <div className="mt-5 min-h-[124px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="rounded-[14px] border border-line bg-surface p-4"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <p className="text-[12px] text-muted">{c.event} · alert to {c.who}</p>
            <p className="mt-1.5 flex items-baseline justify-between gap-3 text-[15px] text-primary">
              {c.title}
              <span className="mono text-[11px] text-muted">{c.time}</span>
            </p>
            <p className="mt-1 text-[13px] text-secondary">{c.body}</p>
            <div className="mt-3 flex gap-1.5">
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] text-accent">In the app</span>
              {c.email && <span className="rounded-full bg-sun-soft px-2 py-0.5 text-[11px] text-primary">Email</span>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <ul className="mt-3 space-y-1.5">
        {CHAIN.map((x, i) =>
          i === step ? null : (
            <li key={x.title}>
              <button
                type="button"
                onClick={() => setStep(i)}
                className={`flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-raised ${i < step ? 'text-secondary' : 'text-muted'}`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${i < step ? 'bg-accent' : 'bg-line-strong'}`} />
                <span className="w-[52px] shrink-0 text-[12px]">{x.who}</span>
                <span className="min-w-0 flex-1 truncate text-[13px]">{x.title}</span>
                <span className="mono text-[11px]">{i < step ? x.time : 'next'}</span>
              </button>
            </li>
          )
        )}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ features bento */

export function BentoCard({ row, className = '', children, id }) {
  return (
    <article id={id} className={`group flex min-w-0 scroll-mt-24 flex-col gap-6 rounded-[22px] border border-line bg-surface p-6 transition-transform duration-200 hover:-translate-y-0.5 sm:p-7 ${className}`} style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div>
        <p className="text-[13px] text-accent">{row.name}</p>
        <h3 className="mt-2 max-w-[560px] text-[22px] leading-[1.25] text-primary">{row.title}</h3>
        <p className="mt-2 max-w-[560px] text-[15px] leading-[24px] text-secondary">{row.body}</p>
      </div>
      <div className="mt-auto min-w-0">{children}</div>
    </article>
  );
}

