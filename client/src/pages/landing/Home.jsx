import { Link } from 'react-router-dom';
import { ArrowUpRight, Bell, ChartLine, Megaphone, SearchCheck } from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { Close, Hero, MiniStrip, ServiceMarquee, StepCard, STEPS } from './sections';
import { Spotlight, StackCards, WordReveal } from './parts';
import { withSound } from '../../lib/sound';

function SectionHead({ eyebrow, title, to, linkText }) {
  return (
    <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-[640px]">
        <p className="mono mb-4 text-xs text-muted">{eyebrow}</p>
        <h2 className="font-display text-[clamp(36px,4.6vw,60px)] leading-[1.04]">{title}</h2>
      </div>
      <Link to={to} className="group inline-flex shrink-0 items-center gap-1.5 text-sm text-primary" {...withSound}>
        <span className="link-draw">{linkText}</span>
        <ArrowUpRight size={16} strokeWidth={1.5} className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

/** The four steps as stacking cards: each one pins and the next slides over it. */
function Steps() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8">
      <SectionHead eyebrow="How it works" title="A request in four steps, from raised to rated" to="/how-it-works" linkText="See the full workflow" />
      <StackCards items={STEPS} render={(s) => <StepCard step={s} />} />
    </section>
  );
}

const SMALL = [
  [Megaphone, 'Notices for the right people', 'Target a role, a department or a year'],
  [SearchCheck, 'Lost and found with claims', 'Post with a photo, the owner claims it'],
  [Bell, 'Live alerts and email', 'Every change arrives the moment it happens'],
  [ChartLine, 'Analytics for the admin', 'Load, speed, deadlines and ratings by week'],
];

function FeaturePreview() {
  return (
    <section className="grain relative bg-paper py-28">
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8">
        <SectionHead eyebrow="Features" title="Requests first, and the rest of campus next to them" to="/features" linkText="See every feature" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Spotlight as={Link} to="/features" className="card group flex flex-col p-8 transition-transform duration-200 hover:-translate-y-0.5">
            <p className="relative mono text-xs text-muted">Bookings</p>
            <h3 className="relative mt-3 max-w-[420px] text-[26px] leading-[1.2] text-primary">Book labs, halls and courts without a clash</h3>
            <p className="relative mt-3 max-w-[460px] text-[15px] leading-[24px] text-secondary">See the day as one strip of free and booked time. Two bookings for the same room can never overlap.</p>
            <div className="relative mt-auto pt-10">
              <MiniStrip />
            </div>
          </Spotlight>
          <ul className="card divide-y divide-line">
            {SMALL.map(([Icon, title, line]) => (
              <li key={title}>
                <Link to="/features" className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-raised" {...withSound}>
                  <Icon size={18} strokeWidth={1.5} className="shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] text-primary">{title}</span>
                    <span className="block text-[13px] text-secondary">{line}</span>
                  </span>
                  <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const ROLE_LINKS = [
  ['Students', 'Raise, book, claim'],
  ['Faculty', 'Book labs, post notices'],
  ['Service team', 'A queue by priority'],
  ['Admin', 'Assign, manage, review'],
];

function RolesPreview() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8">
      <SectionHead eyebrow="Roles" title="Four roles, each with its own home screen" to="/roles" linkText="Compare the roles" />
      <div className="grid gap-px overflow-hidden rounded-[20px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {ROLE_LINKS.map(([role, line], i) => (
          <Link key={role} to={`/roles?role=${i}`} className="group bg-surface p-7 transition-colors hover:bg-raised" {...withSound}>
            <span className="mb-10 block h-1 w-8 rounded-full" style={{ background: ['var(--c-pine)', 'var(--c-lawn)', 'var(--c-sun)', 'var(--c-brick)'][i] }} />
            <span className="flex items-center justify-between">
              <span className="text-[19px] text-primary">{role}</span>
              <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1 block text-[14px] text-secondary">{line}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <MarketingLayout>
      <Hero />
      <ServiceMarquee />
      <WordReveal
        text="Paper registers get lost. WhatsApp groups forget. Campus360 gives every request an owner, a deadline and a record anyone can check."
        highlight={['owner', 'deadline', 'record']}
      />
      <Steps />
      <FeaturePreview />
      <RolesPreview />
      <Close />
    </MarketingLayout>
  );
}
