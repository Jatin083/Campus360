import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus } from 'lucide-react';
import MarketingLayout, { PageIntro } from './MarketingLayout';
import { SectionHead } from './blocks';
import { Close } from './sections';
import { LogoMark } from '../../components/Logo';
import { EASE, spring } from '../../lib/motion';
import { sound } from '../../lib/sound';

export const TONES = ['var(--c-pine)', 'var(--c-lawn)', 'var(--c-sun)', 'var(--c-brick)'];

export const ROLES = [
  {
    name: 'Students',
    who: 'Jatin, MCA year 1',
    line: 'Raise a problem from the hostel corridor, book a court for the evening, and claim the bottle you left at the benches.',
    can: ['Raise requests with photos', 'Watch every step and get alerts', 'Confirm the fix and rate it', 'Book courts and labs', 'Claim lost items'],
    stats: [['Open', '1'], ['Waiting for you', '1'], ['Closed', '6']],
    list: [
      ['C360-4F2A1', 'Fan not working in Room 214', 'In progress'],
      ['C360-4F287', 'Mess dal served cold', 'Resolved'],
    ],
    listTitle: 'My open requests',
  },
  {
    name: 'Faculty',
    who: 'Faculty Demo, Computer Science',
    line: 'Book a lab for a practical, tell first-years about orientation, and report a dead projector before the next lecture.',
    can: ['Book labs and seminar halls', 'Post notices to a role, department or year', 'Raise requests for classrooms', 'Approved by the admin on sign-up'],
    stats: [['Bookings this week', '3'], ['Notices posted', '2'], ['Open requests', '1']],
    list: [
      ['Tue 24 Nov', 'Computer Lab 1, DBMS practical', '10:00 to 12:00'],
      ['Wed 25 Nov', 'Seminar Hall, guest lecture', '14:00 to 16:00'],
    ],
    listTitle: 'My lab and hall bookings',
  },
  {
    name: 'Service team',
    who: 'Ravi Kumar, Maintenance',
    line: 'Open the queue in the morning, start the most urgent job first, and close it with a note the student can read.',
    can: ['A queue sorted by priority and deadline', 'Start work and resolve with a note', 'Email the moment a job is assigned', 'See overdue jobs first'],
    stats: [['To start', '2'], ['In progress', '1'], ['Overdue', '1']],
    list: [
      ['C360-4F271', 'Tap leaking, Block B washroom', '6h overdue'],
      ['C360-4F2A1', 'Fan not working in Room 214', '14h left'],
    ],
    listTitle: 'Next up, by priority',
  },
  {
    name: 'Admin',
    who: 'Priya, General Administration',
    line: 'Give every new request an owner, keep users, rooms and departments in order, and see which team is falling behind.',
    can: ['Assign and reassign requests', 'Change priority and its deadline', 'Approve faculty accounts', 'Manage users, departments and rooms', 'Analytics and low-rating review'],
    stats: [['To assign', '3'], ['Open', '12'], ['Overdue', '1']],
    list: [
      ['C360-4F29C', 'Wi-Fi drops in the reading room', 'New'],
      ['C360-4F2B4', 'Door lock broken, Girls Hostel A', 'New'],
    ],
    listTitle: 'New requests to assign',
  },
];

export function HomeScreen({ role, tone }) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-line bg-surface" style={{ boxShadow: 'var(--shadow-float)' }}>
      <div className="flex h-11 items-center gap-3 border-b border-line px-4">
        <LogoMark size={16} />
        <span className="text-[13px] text-secondary">{role.name === 'Service team' ? 'My queue' : 'Overview'}</span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone }} />
          {role.who}
        </span>
      </div>
      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        {role.stats.map(([k, v], i) => (
          <div key={k} className="hv-pop px-4 py-3" style={{ '--d': `${i * 80}ms` }}>
            <p className="truncate text-[11px] text-secondary">{k}</p>
            <p className="num mt-1 text-xl text-primary">{v}</p>
          </div>
        ))}
      </div>
      <p className="px-4 pb-1 pt-4 text-[12px] text-primary">{role.listTitle}</p>
      <ul className="divide-y divide-line">
        {role.list.map(([a, b, c], i) => (
          <li key={a + b} className="hv-slide flex items-center gap-3 px-4 py-3" style={{ '--d': `${i * 100}ms` }}>
            <span className="mono w-[74px] shrink-0 text-[10px] text-muted">{a}</span>
            <span className="min-w-0 flex-1 truncate text-[12px] text-primary">{b}</span>
            <span className={`mono shrink-0 text-[10px] ${c.includes('overdue') ? 'text-danger' : 'text-muted'}`}>{c}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RoleSwitcher() {
  const [params, setParams] = useSearchParams();
  const i = Math.min(3, Math.max(0, Number(params.get('role')) || 0));
  const role = ROLES[i];
  const pick = (n) => {
    sound.click();
    setParams({ role: String(n) }, { replace: true, preventScrollReset: true });
  };

  return (
    <section className="shell pb-24">
      <div role="tablist" aria-label="Roles" className="mb-12 flex gap-1 overflow-x-auto rounded-[14px] border border-line bg-surface p-1 sm:inline-flex">
        {ROLES.map((r, n) => (
          <button
            key={r.name}
            role="tab"
            aria-selected={n === i}
            onClick={() => pick(n)}
            className={`relative h-10 shrink-0 rounded-[10px] px-5 text-sm transition-colors ${n === i ? 'text-on-inverted' : 'text-secondary hover:text-primary'}`}
          >
            {n === i && <motion.span layoutId="role-tab" className="absolute inset-0 rounded-[10px] bg-inverted" transition={spring} />}
            <span className="relative">{r.name}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={i}
          role="tabpanel"
          className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: EASE }}
        >
          <div>
            <span className="mb-6 block h-1 w-10 rounded-full" style={{ background: TONES[i] }} />
            <h2 className="font-display text-[clamp(36px,4.4vw,56px)] leading-[1.04]">{role.name}</h2>
            <p className="mt-4 max-w-[480px] text-[16px] leading-[26px] text-secondary">{role.line}</p>
            <ul className="mt-6 space-y-2.5">
              {role.can.map((c) => (
                <li key={c} className="flex items-center gap-2.5 text-[14px] text-primary">
                  <Check size={14} strokeWidth={2} className="shrink-0 text-accent" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="group rounded-[24px] border border-line p-6 sm:p-10" style={{ background: 'var(--c-accent-soft)' }}>
            <HomeScreen role={role} tone={TONES[i]} />
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

const MATRIX = [
  ['Raise a request', [1, 1, 0, 0]],
  ['Assign or reassign a request', [0, 0, 0, 1]],
  ['Start and resolve work', [0, 0, 1, 0]],
  ['Close and rate a fix', [1, 1, 0, 0]],
  ['Book labs, halls and courts', [1, 1, 0, 0]],
  ['Post notices', [0, 1, 0, 1]],
  ['Post and claim lost items', [1, 1, 1, 1]],
  ['Approve faculty accounts', [0, 0, 0, 1]],
  ['See analytics', [0, 0, 0, 1]],
];

function Matrix() {
  return (
    <section className="border-t border-line">
      <div className="shell py-20 lg:py-24">
        <SectionHead title="Who can do what" lead="The server checks every action against this table, so a student can never assign a request and staff can only move the jobs given to them." />
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                <th className="px-6 py-4 font-normal">Action</th>
                {ROLES.map((r, i) => (
                  <th key={r.name} className="px-4 py-4 text-center font-normal">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: TONES[i] }} />
                      {r.name}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MATRIX.map(([action, cells]) => (
                <tr key={action} className="transition-colors hover:bg-raised">
                  <td className="px-6 py-3.5 text-primary">{action}</td>
                  {cells.map((c, i) => (
                    <td key={i} className="px-4 py-3.5 text-center">
                      {c ? <Check size={16} strokeWidth={2} className="inline text-accent" aria-label="Yes" /> : <Minus size={16} strokeWidth={1.5} className="inline text-line-strong" aria-label="No" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default function RolesPage() {
  return (
    <MarketingLayout>
      <PageIntro eyebrow="Roles" title="A home screen for each role" lead="Everyone signs in at the same address and sees only their own work. Pick a role to see the screen it opens on." />
      <RoleSwitcher />
      <Matrix />
      <div className="pt-24">
        <Close />
      </div>
    </MarketingLayout>
  );
}
