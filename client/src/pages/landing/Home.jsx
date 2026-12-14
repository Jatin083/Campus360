import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { Close, Hero, StepVisual, STEPS } from './sections';
import { WordReveal } from './parts';
import { ROWS as FEATURE_ROWS } from './FeaturesPage';
import { TryDemo } from './HowPage';
import { AlertsDemo, BentoCard, BookingDemo, LostDemo, SectionHead } from './blocks';
import { HomeScreen, ROLES, TONES } from './RolesPage';
import { withSound } from '../../lib/sound';

/** The four steps as one grid: every card leads with the screen that step happens on. */
function Steps() {
  return (
    <section className="shell py-20 lg:py-24">
      <SectionHead title="How a request gets fixed" lead="Four steps, and each one has a named person behind it. Nobody has to chase a register or a group chat." to="/how-it-works" linkText="See the full workflow" />
      <ol className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {STEPS.map((s) => (
          <li key={s.n} className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-surface transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex h-[260px] items-center justify-center px-8 py-7" style={{ background: 'var(--c-accent-soft)' }}>
              <div className="w-full max-w-[400px] transition-transform duration-300 group-hover:scale-[1.02]">
                <StepVisual kind={s.visual} />
              </div>
            </div>
            <div className="flex flex-1 gap-5 border-t border-line p-7">
              <span className="font-display text-[28px] leading-none text-muted">{s.n}</span>
              <div>
                <h3 className="text-[20px] leading-[1.25] text-primary">{s.title}</h3>
                <p className="mt-2 max-w-[440px] text-[15px] leading-[24px] text-secondary">{s.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FeaturePreview() {
  const [, bookings, notices, , alerts] = FEATURE_ROWS;
  return (
    <section className="border-t border-line">
      <div className="shell py-20 lg:py-24">
        <SectionHead title="Rooms, notices, lost items and alerts" lead="The same login books a lab by the hour, posts a notice to one department and returns a lost bottle." to="/features" linkText="See every feature" />
        <div className="grid gap-5 lg:grid-cols-3">
          <BentoCard row={bookings} className="lg:col-span-2">
            <BookingDemo />
          </BentoCard>
          <BentoCard row={notices}>{notices.visual}</BentoCard>
          <BentoCard row={{ name: 'Lost and found', title: 'Post what you found, and the owner claims it', body: 'A photo and the place is enough. The owner says how they know it is theirs, and the finder decides.' }}>
            <LostDemo />
          </BentoCard>
          <BentoCard row={{ ...alerts, body: 'Each move on a request alerts the next person in the app at once. A new assignment also goes out by email.' }} className="lg:col-span-2">
            <AlertsDemo />
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

/** Pick a role on the left; its real home screen opens on the right. */
function RolesPreview() {
  const [active, setActive] = useState(0);
  const role = ROLES[active];
  return (
    <section className="border-t border-line">
      <div className="shell py-20 lg:py-24">
        <SectionHead title="A home screen for each role" lead="Students, faculty, the service team and the admin each open on their own work. Pick one to see it." to={`/roles?role=${active}`} linkText="Compare the roles" />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-14">
          <div role="tablist" aria-label="Roles" className="flex flex-col gap-2">
            {ROLES.map((r, i) => {
              const on = i === active;
              return (
                <button
                  key={r.name}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className={`group flex items-start gap-4 rounded-[18px] border p-5 text-left transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 ${on ? 'border-line-strong bg-body' : 'border-transparent hover:bg-body/60'}`}
                  {...withSound}
                >
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TONES[i] }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[19px] text-primary">{r.name}</span>
                      <span className="truncate text-[12px] text-muted">{r.who}</span>
                    </span>
                    <span className={`mt-1.5 block text-[14px] leading-[22px] ${on ? 'text-secondary' : 'text-muted'}`}>{r.line}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="group lg:sticky lg:top-28">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                <HomeScreen role={role} tone={TONES[active]} />
                <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {role.can.map((c) => (
                    <li key={c} className="flex items-start gap-2.5 text-[14px] text-secondary">
                      <Check size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" />
                      {c}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <MarketingLayout>
      <Hero />
      <WordReveal
        text="Today a broken fan goes into a paper register or a WhatsApp group, and nobody owns it. Campus360 gives each request one owner, a deadline and a history you can check."
        highlight={['owner', 'deadline', 'history']}
        cards={[
          { word: 'owner', label: 'Owner', value: 'Ravi Kumar, Maintenance', note: 'Named by the admin' },
          { word: 'deadline', label: 'Deadline', value: '24 hours', note: 'Set by the priority' },
          { word: 'history', label: 'History', value: '3 changes', note: 'Each with a name and a time' },
        ]}
      />
      <Steps />
      <FeaturePreview />
      <RolesPreview />
      <TryDemo />
      <Close />
    </MarketingLayout>
  );
}
