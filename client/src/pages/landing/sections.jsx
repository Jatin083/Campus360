import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  BedDouble,
  Bell,
  CalendarDays,
  ChartLine,
  DoorOpen,
  Droplets,
  FlaskConical,
  Hammer,
  History,
  Megaphone,
  Menu,
  Plug,
  SearchCheck,
  Smartphone,
  Star,
  Utensils,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { LogoMark } from '../../components/Logo';
import TicketJourney from '../../components/TicketJourney';
import { useCurtain } from '../../components/Curtain';
import { EASE, useReducedMotion } from '../../lib/motion';
import { setSoundEnabled, sound, useSoundEnabled, withSound } from '../../lib/sound';
import { BlurIn, Scramble, StackCards } from './parts';

/* ------------------------------------------------------------------ nav */

export function SoundToggle() {
  const on = useSoundEnabled();
  return (
    <button
      className="btn-ghost h-9 w-9 p-0"
      aria-pressed={on}
      aria-label={on ? 'Turn interface sounds off' : 'Turn interface sounds on'}
      title={on ? 'Sounds on' : 'Sounds off'}
      onClick={() => {
        sound.toggle(!on);
        setSoundEnabled(!on);
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={String(on)} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.15 }}>
          {on ? <Volume2 size={18} strokeWidth={1.5} /> : <VolumeX size={18} strokeWidth={1.5} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* ------------------------------------------------------------------ hero */

const ROWS = [
  ['C360-4F2A1', 'Fan not working in Room 214', 'In progress', 'var(--c-warning)', '14h left'],
  ['C360-4F29C', 'Wi-Fi drops in the reading room', 'Assigned', 'var(--c-text-2)', '20h left'],
  ['C360-4F287', 'Projector will not start, CR-105', 'Resolved', 'var(--c-success)', '2h ago'],
  ['C360-4F271', 'Tap leaking, Block B washroom', 'Raised', 'var(--c-info)', '3d left'],
];

/** A still of the real app: the admin overview the visitor will use. */
export function AppWindow() {
  return (
    <div className="overflow-hidden rounded-[18px] border border-line bg-surface" style={{ boxShadow: 'var(--shadow-float)' }}>
      <div className="flex h-11 items-center gap-3 border-b border-line px-4">
        <LogoMark size={16} />
        <span className="text-[13px] text-secondary">Overview</span>
        <span className="mono ml-auto text-[11px] text-muted">November 2026</span>
      </div>
      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        {[
          ['To assign', '3'],
          ['Open', '12'],
          ['Overdue', '1'],
        ].map(([k, v], i) => (
          <div key={k} className="px-4 py-3">
            <p className="text-[11px] text-secondary">{k}</p>
            <p className={`num mt-1 text-xl ${i === 2 ? 'text-danger' : 'text-primary'}`}>{v}</p>
          </div>
        ))}
      </div>
      <ul className="divide-y divide-line">
        {ROWS.map(([id, title, st, tone, due]) => (
          <li key={id} className="flex items-center gap-3 px-4 py-2.5">
            <span className="mono hidden w-[78px] shrink-0 text-[10px] text-muted sm:block">{id}</span>
            <span className="min-w-0 flex-1 truncate text-[12px] text-primary">{title}</span>
            <span className="inline-flex w-[78px] shrink-0 items-center gap-1.5 text-[11px] text-secondary">
              <span className="dot" style={{ background: tone }} />
              {st}
            </span>
            <span className="mono w-[52px] shrink-0 text-right text-[10px] text-muted">{due}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero() {
  const go = useCurtain();
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // #11 Parallax hero: the window and the ticket drift at different speeds as the hero leaves.
  // Only on wide screens, where the two sit side by side; stacked on a phone they would collide.
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const still = reduced || !wide;
  const yWindow = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -60]);
  const yTicket = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -150]);

  return (
    <section ref={ref} className="grain relative overflow-hidden pb-24 pt-32 lg:min-h-[100svh] lg:pb-16 lg:pt-36">
      {/* #1 Grainy gradient: campus colours, softly blurred, with the paper grain on top */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-[10%] -top-[20%] h-[70vh] w-[60vw] rounded-full bg-lawn opacity-35 blur-[120px]" />
        <div className="absolute right-[18%] top-[30%] h-[42vh] w-[34vw] rounded-full bg-sun opacity-30 blur-[110px]" />
        <div className="absolute -bottom-[10%] right-[0%] h-[40vh] w-[30vw] rounded-full bg-brick opacity-20 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-16 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div>
          <motion.p
            className="mono mb-6 flex items-center gap-2 text-xs text-secondary"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <span className="dot bg-brick" />
            Built for SGT University, Gurugram
          </motion.p>
          <BlurIn text="The service desk for the SGT campus" className="font-display text-[clamp(44px,6.4vw,84px)] leading-[1.0] text-primary" delay={0.1} />
          <motion.p
            className="mt-6 max-w-[520px] text-[17px] leading-[28px] text-secondary"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: EASE, delay: 0.65 }}
          >
            Raise a hostel, IT, mess or maintenance request in a minute. It reaches the right team with a deadline, and you watch every step until it is fixed.
          </motion.p>
          <motion.div
            className="mt-9 flex flex-wrap items-center gap-3"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: EASE, delay: 0.75 }}
          >
            <button className="btn-primary btn-lg group" onClick={() => go('/register')} {...withSound}>
              Raise a request
              <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:translate-x-[3px]" />
            </button>
            <Link to="/how-it-works" className="btn-secondary btn-lg" {...withSound}>
              See how it works
            </Link>
          </motion.div>
          <motion.p
            className="mono mt-10 text-xs text-muted"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.95 }}
          >
            High-priority requests get a 24-hour deadline
          </motion.p>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:h-[620px]">
          <motion.div
            style={{ y: yWindow }}
            initial={reduced ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="lg:absolute lg:right-0 lg:top-0 lg:w-[86%]"
          >
            <AppWindow />
          </motion.div>
          <motion.div style={{ y: yTicket }} className="mt-6 lg:absolute lg:left-0 lg:top-[236px] lg:mt-0 lg:w-[60%]">
            <div className="origin-top-left lg:scale-[0.86]">
              <TicketJourney />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ marquee */

export const SERVICES = [
  [BedDouble, 'Hostel rooms'],
  [Wifi, 'Wi-Fi and IT'],
  [Plug, 'Electrical'],
  [Droplets, 'Plumbing'],
  [Hammer, 'Carpentry and repairs'],
  [Utensils, 'Mess and food'],
  [FlaskConical, 'Computer labs'],
  [DoorOpen, 'Seminar halls'],
  [CalendarDays, 'Sports courts'],
  [SearchCheck, 'Lost and found'],
];

/** #14 Marquee: everything Campus360 handles, in one slow row. */
export function ServiceMarquee() {
  const row = (hidden) =>
    SERVICES.map(([Icon, label]) => (
      <li key={`${label}-${hidden}`} className="flex shrink-0 items-center gap-3 px-8 text-[15px] text-secondary" aria-hidden={hidden || undefined}>
        <Icon size={18} strokeWidth={1.5} className="text-accent" />
        {label}
      </li>
    ));
  return (
    <section className="marquee border-y border-line bg-surface/60 py-6" aria-label="Services covered">
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="marquee-track flex w-max">
          {row(false)}
          {row(true)}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ how it works */

export const STEPS = [
  {
    n: '01',
    title: 'Raise it in a minute',
    body: 'Pick a category, say where, add up to three photos. Priority sets the deadline: 24 hours, 3 days or 7 days.',
    tone: 'var(--c-brick-soft)',
    visual: 'raise',
  },
  {
    n: '02',
    title: 'It reaches the right team',
    body: 'Electrical goes to maintenance, Wi-Fi to IT services. The admin names one person who owns it, and they hear about it at once.',
    tone: 'var(--c-sun-soft)',
    visual: 'assign',
  },
  {
    n: '03',
    title: 'You watch every step',
    body: 'Each change lands in your notifications and on the ticket, with who did it and when. Nothing waits in a register.',
    tone: 'var(--c-accent-soft)',
    visual: 'track',
  },
  {
    n: '04',
    title: 'You close it and rate it',
    body: 'Confirm the fix or reopen it. Ratings of two stars or less go to the admin to review.',
    tone: 'var(--c-surface)',
    visual: 'rate',
  },
];

export function StepVisual({ kind }) {
  if (kind === 'raise')
    return (
      <div className="grid grid-cols-2 gap-2">
        {[
          [BedDouble, 'Hostel'],
          [Wifi, 'IT and network'],
          [Plug, 'Electrical', true],
          [Utensils, 'Mess and food'],
        ].map(([Icon, l, on]) => (
          <div key={l} className={`flex h-12 items-center gap-2.5 rounded-[10px] border bg-surface px-3 text-sm ${on ? 'border-primary text-primary' : 'border-line text-secondary'}`}>
            <Icon size={16} strokeWidth={1.5} /> {l}
          </div>
        ))}
        <div className="col-span-2 mt-2 flex h-12 items-center rounded-[10px] border border-line bg-surface px-3 text-sm text-primary">Fan not working in Room 214</div>
      </div>
    );
  if (kind === 'assign')
    return (
      <div className="space-y-2 rounded-[14px] border border-line bg-surface p-4">
        <p className="text-xs text-muted">Department</p>
        <div className="flex h-10 items-center rounded-lg border border-line px-3 text-sm">Maintenance</div>
        <p className="pt-2 text-xs text-muted">Owner</p>
        {['Ravi Kumar', 'Sunil, electrician'].map((n, i) => (
          <div key={n} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm ${i === 0 ? 'bg-accent-soft text-primary' : 'text-secondary'}`}>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-surface text-[11px]">{n[0]}</span>
            {n}
          </div>
        ))}
      </div>
    );
  if (kind === 'track')
    return (
      <div className="space-y-2">
        {[
          ['Assigned to Ravi Kumar', '09:20'],
          ['Work started, part ordered', '10:05'],
          ['Regulator replaced', '11:40'],
        ].map(([t, time], i) => (
          <div key={t} className="flex items-center gap-3 rounded-[12px] border border-line bg-surface px-4 py-3" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <Bell size={16} strokeWidth={1.5} className={i === 2 ? 'text-success' : 'text-accent'} />
            <span className="flex-1 text-sm text-primary">{t}</span>
            <span className="mono text-xs text-muted">{time}</span>
          </div>
        ))}
      </div>
    );
  return (
    <div className="rounded-[14px] border border-line bg-surface p-5">
      <p className="text-sm text-primary">Is it fixed</p>
      <div className="mt-3 flex gap-1.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star key={s} size={26} strokeWidth={1.5} style={{ color: 'var(--c-star)', fill: s <= 4 ? 'var(--c-star)' : 'transparent' }} />
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <span className="btn-primary h-9 text-[13px]">Confirm and close</span>
        <span className="btn-secondary h-9 text-[13px]">Reopen</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ features */

export function MiniStrip() {
  return (
    <div className="mt-6">
      <div className="relative h-9 overflow-hidden rounded-lg border border-line bg-raised">
        <div className="absolute inset-y-0 left-[12%] w-[18%] border-x border-surface bg-line-strong" />
        <div className="absolute inset-y-0 left-[46%] w-[14%] border-x border-surface bg-line-strong" />
        <div className="absolute inset-y-1 left-[66%] w-[16%] rounded-md border-2 border-accent bg-accent-soft" />
      </div>
      <div className="mono mt-1.5 flex justify-between text-[10px] text-muted">
        {['08', '10', '12', '14', '16', '18', '20'].map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
    </div>
  );
}

export function MiniChart() {
  return (
    <svg viewBox="0 0 300 90" className="mt-6 w-full" aria-hidden="true">
      {[20, 45, 70].map((y) => (
        <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="var(--c-line)" />
      ))}
      <path d="M0 70 C 40 66, 60 50, 100 52 S 160 30, 200 34 S 260 14, 300 18 L300 90 L0 90Z" fill="var(--c-accent-soft)" />
      <path d="M0 70 C 40 66, 60 50, 100 52 S 160 30, 200 34 S 260 14, 300 18" fill="none" stroke="var(--c-accent)" strokeWidth="2" />
      <path d="M0 78 C 50 76, 80 66, 120 64 S 200 52, 300 40" fill="none" stroke="var(--c-text-3)" strokeWidth="1.5" strokeDasharray="4 4" />
    </svg>
  );
}

/* ------------------------------------------------------------------ deadlines */

export const SLA = [
  ['24h', 'High priority', 'Unsafe, or it stops work. Overdue ones go straight to the department head.', 'var(--c-brick)'],
  ['3 days', 'Medium priority', 'Needs fixing this week, like a broken fan or a flickering projector.', 'var(--c-sun)'],
  ['7 days', 'Low priority', 'Can wait a little, like a loose shelf or a menu change.', 'var(--c-lawn)'],
];

export function Deadlines() {
  return (
    <section id="deadlines" className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8">
      <div className="mb-14 max-w-[680px]">
        <p className="mono mb-4 text-xs text-muted">Deadlines</p>
        <h2 className="font-display text-[clamp(36px,4.6vw,60px)] leading-[1.04]">Every request gets a deadline the moment it is raised</h2>
        <p className="mt-5 max-w-[520px] text-[16px] leading-[26px] text-secondary">An hourly check flags anything past its deadline, so slow departments show up in the numbers.</p>
      </div>
      <div className="grid gap-px overflow-hidden rounded-[20px] border border-line bg-line md:grid-cols-3">
        {SLA.map(([fig, label, body, tone]) => (
          <div key={label} className="bg-surface p-8">
            <span className="mb-8 block h-1 w-10 rounded-full" style={{ background: tone }} />
            <p className="font-display text-[64px] leading-none text-primary">
              <Scramble text={fig} />
            </p>
            <p className="mt-4 text-[15px] text-primary">{label}</p>
            <p className="mt-1 text-[14px] leading-[22px] text-secondary">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ close and footer */

export function Close() {
  const go = useCurtain();
  return (
    <section className="px-5 pb-10 sm:px-8">
      {/* #5 Halftone: a printed-dot texture on the pine band */}
      <div className="halftone relative mx-auto max-w-[1240px] overflow-hidden rounded-[28px] bg-pine px-8 py-20 text-center sm:px-16">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-[18px] bg-body">
          <LogoMark size={40} />
        </span>
        <h2 className="font-display mx-auto mt-8 max-w-[760px] text-[clamp(36px,5vw,64px)] leading-[1.04] text-on-inverted">Campus360 for students and staff at SGT</h2>
        <p className="mx-auto mt-5 max-w-[460px] text-[16px] leading-[26px] text-on-inverted/80">Sign up with your college email and raise your first request today.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button className="btn btn-lg group bg-body text-primary hover:bg-surface" onClick={() => go('/register')} {...withSound}>
            Create an account
            <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:translate-x-[3px]" />
          </button>
          <button className="btn btn-lg border border-on-inverted/30 text-on-inverted hover:bg-on-inverted/10" onClick={() => go('/login')} {...withSound}>
            Log in
          </button>
        </div>
      </div>
    </section>
  );
}

/** One step of the workflow as a full card, for the stacking scroll cards. */
export function StepCard({ step }) {
  return (
    <article className="grid h-full gap-10 overflow-hidden rounded-[24px] border border-line p-8 sm:p-12 lg:grid-cols-2 lg:items-center" style={{ background: step.tone, boxShadow: 'var(--shadow-float)' }}>
      <div>
        <p className="mono text-sm text-muted">{step.n}</p>
        <h3 className="font-display mt-4 text-[clamp(30px,3.4vw,46px)] leading-[1.06]">{step.title}</h3>
        <p className="mt-4 max-w-[440px] text-[16px] leading-[26px] text-secondary">{step.body}</p>
      </div>
      <div className="mx-auto w-full max-w-[420px]">
        <StepVisual kind={step.visual} />
      </div>
    </article>
  );
}
