import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { Bell, Check, CheckCircle2, MapPin } from 'lucide-react';
import MarketingLayout, { PageIntro } from './MarketingLayout';
import { Close, MiniChart } from './sections';
import { CountUp } from '../../components/ui';
import { EASE, spring, useReducedMotion } from '../../lib/motion';
import { sound } from '../../lib/sound';

/* Each visual is a small working copy of the real screen, with plausible campus data. */

const ROUTES = [
  ['Electrical', 'Maintenance'],
  ['Plumbing', 'Maintenance'],
  ['Wi-Fi and IT', 'IT Services'],
  ['Hostel rooms', 'Hostel Office'],
  ['Mess and food', 'Mess Committee'],
];
const DEPTS = ['Maintenance', 'IT Services', 'Hostel Office', 'Mess Committee'];

function RoutingVisual() {
  const [hover, setHover] = useState(0);
  const dept = ROUTES[hover][1];
  return (
    <div className="card grid grid-cols-2 gap-6 p-6">
      <div>
        <p className="mb-3 text-xs text-muted">Category</p>
        <ul className="space-y-1.5">
          {ROUTES.map(([c], i) => (
            <li key={c}>
              <button
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onClick={() => setHover(i)}
                className={`flex h-10 w-full items-center rounded-lg px-3 text-left text-sm transition-colors ${hover === i ? 'bg-accent-soft text-primary' : 'text-secondary hover:bg-raised'}`}
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mb-3 text-xs text-muted">Goes to</p>
        <ul className="space-y-1.5">
          {DEPTS.map((d) => (
            <li key={d} className="relative flex h-10 items-center rounded-lg px-3 text-sm">
              {d === dept && <motion.span layoutId="route-hit" className="absolute inset-0 rounded-lg border border-accent bg-surface" transition={spring} />}
              <span className={`relative ${d === dept ? 'text-primary' : 'text-muted'}`}>{d}</span>
              {d === dept && <Check size={14} strokeWidth={2} className="relative ml-auto text-accent" />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const HOURS = ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];
const BOOKED = { '10': 'DBMS practical, Shweta Prakash', '11': 'DBMS practical, Shweta Prakash', '15': 'Project group, Aisha Khan' };

function BookingVisual() {
  const [pick, setPick] = useState(['13']);
  const clash = pick.find((h) => BOOKED[h]);
  const toggle = (h) => {
    sound.click();
    setPick((p) => (p.includes(h) ? p.filter((x) => x !== h) : [...p, h].sort()));
  };
  return (
    <div className="card p-6">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-sm text-primary">Computer Lab 1</p>
        <p className="mono text-xs text-muted">Tue 24 Nov</p>
      </div>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {HOURS.map((h) => {
          const booked = BOOKED[h];
          const on = pick.includes(h);
          return (
            <button
              key={h}
              onClick={() => toggle(h)}
              aria-pressed={on}
              aria-label={`${h}:00${booked ? `, booked: ${booked}` : ''}`}
              className={`mono h-14 rounded-md border text-[11px] transition-colors ${
                on && booked ? 'border-danger bg-danger-soft text-danger' : on ? 'border-accent bg-accent-soft text-primary' : booked ? 'border-transparent bg-line-strong text-secondary' : 'border-line bg-raised text-muted hover:border-line-strong'
              }`}
            >
              {h}
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={clash ? `c${clash}` : `ok${pick.length}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className={`mt-4 text-[13px] ${clash ? 'text-danger' : 'text-secondary'}`}
        >
          {clash ? `${clash}:00 overlaps "${BOOKED[clash]}". Pick another hour` : pick.length ? `${pick.length} hour${pick.length > 1 ? 's' : ''} free. Ready to book` : 'Tap an hour to try it'}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

const AUD = { student: 1840, faculty: 120, cse: 410, y1: 520 };

function NoticeVisual() {
  const [on, setOn] = useState({ student: true, cse: true, y1: true, faculty: false });
  // Plausible reach for the demo audience
  let n = 0;
  if (on.student) n = on.cse ? (on.y1 ? 128 : AUD.cse) : on.y1 ? AUD.y1 : AUD.student;
  if (on.faculty) n += on.cse ? 34 : AUD.faculty;
  if (!on.student && !on.faculty) n = on.cse ? 444 : AUD.student + AUD.faculty;
  const chips = [
    ['student', 'Students'],
    ['faculty', 'Faculty'],
    ['cse', 'Computer Science'],
    ['y1', 'Year 1'],
  ];
  return (
    <div className="card p-6">
      <p className="text-sm text-primary">Lab orientation on Friday at 11:00</p>
      <p className="mt-1 text-[13px] text-secondary">Computer Lab 1 and 2, bring your ID card</p>
      <p className="mb-2 mt-6 text-xs text-muted">Who sees it</p>
      <div className="flex flex-wrap gap-2">
        {chips.map(([k, l]) => (
          <button
            key={k}
            className="chip"
            aria-pressed={on[k]}
            onClick={() => {
              sound.click();
              setOn({ ...on, [k]: !on[k] });
            }}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="mt-6 flex items-baseline gap-2 border-t border-line pt-4">
        <span className="num text-[28px] leading-none text-primary">
          <CountUp value={n} />
        </span>
        <span className="text-[13px] text-secondary">people get this notice</span>
      </div>
    </div>
  );
}

/** A steel bottle drawn in SVG: body, cap, label band, a soft highlight and its shadow. */
function Bottle() {
  return (
    <svg viewBox="0 0 200 140" className="h-[78%]" aria-hidden="true">
      <defs>
        <linearGradient id="steel" x1="0" x2="1">
          <stop offset="0" stopColor="#1b1d1f" />
          <stop offset="0.35" stopColor="#3a3e42" />
          <stop offset="0.55" stopColor="#5d6268" />
          <stop offset="0.75" stopColor="#2c2f33" />
          <stop offset="1" stopColor="#141517" />
        </linearGradient>
        <linearGradient id="cap" x1="0" x2="1">
          <stop offset="0" stopColor="#0e0f10" />
          <stop offset="0.5" stopColor="#34373b" />
          <stop offset="1" stopColor="#0e0f10" />
        </linearGradient>
        <radialGradient id="shade" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="128" rx="46" ry="6" fill="url(#shade)" />
      <g transform="rotate(-8 100 70)">
        <rect x="78" y="30" width="44" height="96" rx="14" fill="url(#steel)" />
        <rect x="86" y="14" width="28" height="20" rx="5" fill="url(#cap)" />
        <rect x="78" y="70" width="44" height="18" fill="var(--c-pine)" opacity="0.9" />
        <rect x="90" y="36" width="5" height="84" rx="2.5" fill="#fff" opacity="0.18" />
      </g>
    </svg>
  );
}

function LostVisual() {
  const [claimed, setClaimed] = useState(false);
  return (
    <div className="card overflow-hidden">
      <div className="relative grid aspect-[16/9] place-items-center overflow-hidden bg-raised">
        <Bottle />
      </div>
      <div className="p-6">
        <p className="text-xs">
          <span className="text-accent">Found</span>
          <span className="text-muted"> · Bottle · {claimed ? 'claimed' : 'open'}</span>
        </p>
        <p className="mt-2 text-[17px] text-primary">Black Milton water bottle</p>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-secondary">
          <MapPin size={13} strokeWidth={1.5} /> Sports Complex, badminton court benches
        </p>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sound.click();
            setClaimed((c) => !c);
          }}
          className={`mt-5 w-full ${claimed ? 'btn-secondary' : 'btn-primary'}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(claimed)} className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
              {claimed ? (
                <>
                  <CheckCircle2 size={16} strokeWidth={1.5} className="text-success" /> Claim sent to Rohan
                </>
              ) : (
                'This is mine'
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

const ALERTS = [
  ['Request assigned to you', 'Fan not working in Room 214, Boys Hostel B', '09:20'],
  ['Request in progress', 'Ravi Kumar started work on C360-4F2A1', '10:05'],
  ['Booking confirmed', 'Badminton Court, 17:00 to 18:00', '10:12'],
  ['Request resolved', 'Regulator replaced. Confirm and rate it', '11:40'],
];

function AlertsVisual() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-20%' });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? ALERTS.length : 0);
  useEffect(() => {
    if (!inView || reduced) return undefined;
    const id = setInterval(() => setShown((n) => (n >= ALERTS.length ? n : n + 1)), 700);
    return () => clearInterval(id);
  }, [inView, reduced]);
  return (
    <div ref={ref} className="flex min-h-[340px] flex-col justify-end gap-2">
      <AnimatePresence initial={false}>
        {ALERTS.slice(0, shown).map(([t, m, time]) => (
          <motion.div
            key={t}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: spring }}
            className="flex gap-3 rounded-[14px] border border-line bg-surface p-4"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <Bell size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-3 text-sm text-primary">
                {t}
                <span className="mono text-[11px] text-muted">{time}</span>
              </p>
              <p className="truncate text-[13px] text-secondary">{m}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function AnalyticsVisual() {
  return (
    <div className="card p-6">
      <div className="grid grid-cols-3 gap-4 border-b border-line pb-5">
        {[
          ['Open', '12'],
          ['Avg. to resolve', '21.4h'],
          ['Avg. rating', '3.86'],
        ].map(([k, v]) => (
          <div key={k}>
            <p className="text-xs text-secondary">{k}</p>
            <p className="num mt-1 text-[22px] text-primary">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs text-muted">Raised and resolved, last 8 weeks</p>
      <MiniChart />
    </div>
  );
}

const ROWS = [
  {
    id: 'requests',
    eyebrow: 'Service requests',
    title: 'Every request finds its team on its own',
    body: 'Each category is tied to one department, so a sparking socket reaches maintenance and a dead Wi-Fi point reaches IT without anyone forwarding it.',
    facts: ['Up to three photos per request', 'Deadline set by priority', 'A ticket number to quote'],
    visual: <RoutingVisual />,
    hint: 'Point at a category',
  },
  {
    id: 'bookings',
    eyebrow: 'Facility booking',
    title: 'Labs, halls and courts, booked by the hour',
    body: 'Pick a room and a day and see what is free. The server checks every slot again before it saves, so two people never get the same hour.',
    facts: ['Seven rooms and courts in the demo', 'Up to 4 hours per booking', 'Open up to 60 days ahead'],
    visual: <BookingVisual />,
    hint: 'Tap the hours',
  },
  {
    id: 'notices',
    eyebrow: 'Notices and events',
    title: 'Notices that reach only the people they are for',
    body: 'Faculty and admins choose a role, a department or a year. First-years in Computer Science see their lab orientation; nobody else has to scroll past it.',
    facts: ['Pinned notices stay on top', 'Events carry a date and time', 'Old notices hide on their expiry date'],
    visual: <NoticeVisual />,
    hint: 'Change the audience',
  },
  {
    id: 'lost-found',
    eyebrow: 'Lost and found',
    title: 'Post what you found, and the owner claims it',
    body: 'A photo and a place is enough. The owner says how they know it is theirs, you get an email, and you mark it returned when it is handed over.',
    facts: ['Search by type and place', 'One claim per person', 'Returned items leave the list'],
    visual: <LostVisual />,
    hint: 'Try the claim',
  },
  {
    id: 'alerts',
    eyebrow: 'Notifications',
    title: 'The right person hears about it at once',
    body: 'Assignments, status changes, bookings and notices arrive live in the app. The ones that need action also go out by email.',
    facts: ['Live in-app alerts', 'Email on assignment and status change', 'Overdue high priority goes to the head'],
    visual: <AlertsVisual />,
  },
  {
    id: 'analytics',
    eyebrow: 'Analytics',
    title: 'The admin sees where requests get stuck',
    body: 'Open load by department, average time to resolve, deadlines missed and ratings, week by week. Ratings of two stars or less wait for review.',
    facts: ['Weekly raised and resolved trend', 'Load by department and priority', 'Low ratings flagged for review'],
    visual: <AnalyticsVisual />,
  },
];

function FeatureRow({ row, i }) {
  const flip = i % 2 === 1;
  return (
    <section id={row.id} className={`border-t border-line ${i % 2 === 1 ? 'bg-paper/60' : ''}`}>
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div className={flip ? 'lg:order-2' : ''}>
          <p className="mono mb-4 text-xs text-muted">
            {String(i + 1).padStart(2, '0')} · {row.eyebrow}
          </p>
          <h2 className="font-display text-[clamp(32px,3.8vw,50px)] leading-[1.06]">{row.title}</h2>
          <p className="mt-5 max-w-[480px] text-[16px] leading-[26px] text-secondary">{row.body}</p>
          <ul className="mt-6 space-y-2">
            {row.facts.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-[14px] text-primary">
                <Check size={14} strokeWidth={2} className="shrink-0 text-accent" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className={flip ? 'lg:order-1' : ''}>
          {row.visual}
        </div>
      </div>
    </section>
  );
}

export default function FeaturesPage() {
  return (
    <MarketingLayout>
      <PageIntro
        eyebrow="Features"
        title="Six parts of campus life, in one place"
        lead="Service requests are the heart of Campus360. Bookings, notices, lost and found, alerts and analytics sit next to them, so nobody hunts through four WhatsApp groups."
      >
        <nav className="mt-10 flex flex-wrap gap-2" aria-label="Jump to a feature">
          {ROWS.map((r) => (
            <a key={r.id} href={`#${r.id}`} className="chip">
              {r.eyebrow}
            </a>
          ))}
        </nav>
      </PageIntro>
      {ROWS.map((row, i) => (
        <FeatureRow key={row.id} row={row} i={i} />
      ))}
      <div className="pt-24">
        <Close />
      </div>
    </MarketingLayout>
  );
}
