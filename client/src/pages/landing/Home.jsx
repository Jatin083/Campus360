import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import MarketingLayout from './MarketingLayout';
import { Close, Hero, ServiceMarquee, StepCard, STEPS } from './sections';
import { StackCards, WordReveal } from './parts';
import { Cell as FeatureCell, ROWS as FEATURE_ROWS } from './FeaturesPage';
import { TryDemo } from './HowPage';
import { withSound } from '../../lib/sound';

function SectionHead({ eyebrow, title, to, linkText }) {
  return (
    <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-[640px]">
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

/** Two live features from the Features page, in the same hairline grid. */
function FeaturePreview() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 pt-28 sm:px-8">
        <SectionHead eyebrow="Features" title="Requests first, and the rest of campus next to them" to="/features" linkText="See every feature" />
      </div>
      <div className="border-y border-line">
        <div className="mx-auto grid max-w-[1240px] gap-px bg-line lg:grid-cols-3">
          {FEATURE_ROWS.slice(1, 3).map((r, i) => (
            <FeatureCell key={r.id} row={r} n={i + 2} />
          ))}
        </div>
      </div>
      <div className="pb-4" />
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
      <TryDemo />
      <Close />
    </MarketingLayout>
  );
}
