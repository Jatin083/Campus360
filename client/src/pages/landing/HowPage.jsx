import { Link } from 'react-router-dom';
import MarketingLayout, { PageIntro } from './MarketingLayout';
import { Close, STEPS, StepVisual } from './sections';
import TicketJourney from '../../components/TicketJourney';
import DemoAccounts from '../../components/DemoAccounts';
import { STATUS_TONE } from '../../lib/constants';
import { withSound } from '../../lib/sound';

const RULES = [
  ['Raised', 'Assigned', 'Admin', 'Picks a department and one staff member, and may correct the priority', 'raised', 'assigned'],
  ['Raised', 'Closed', 'Whoever raised it', 'Withdraws it before anyone is assigned', 'raised', 'closed'],
  ['Assigned', 'In progress', 'The assigned staff member', 'Nobody else on the team can start it', 'assigned', 'in_progress'],
  ['In progress', 'Resolved', 'The assigned staff member', 'Must write what was done', 'in_progress', 'resolved'],
  ['Resolved', 'Closed', 'Whoever raised it', 'Confirms the fix and rates it from 1 to 5', 'resolved', 'closed'],
  ['Resolved', 'In progress', 'Whoever raised it', 'Reopens it, saying what is still wrong', 'resolved', 'in_progress'],
];

const DEADLINES = [
  ['High', '24 hours', 'Unsafe, or it stops work', 'Escalated to the department head', 'var(--c-danger)'],
  ['Medium', '3 days', 'A broken fan, a flickering projector', 'Flagged on the admin dashboard', 'var(--c-warning)'],
  ['Low', '7 days', 'A loose shelf, a menu change', 'Flagged on the admin dashboard', 'var(--c-text-3)'],
];

const FAQ = [
  ['What if nobody picks up my request?', 'Every request has a deadline from the moment it is raised. An hourly check flags anything past it on the admin dashboard, and overdue high-priority requests are emailed to the head of that department.'],
  ['Can I see who is working on it?', 'Yes. The ticket shows the department, the staff member and every change with the time and a note. You also get an alert each time it moves.'],
  ['What if it is not really fixed?', 'Reopen it from the ticket and say what is still wrong. It goes back to the same person, and the deadline keeps counting.'],
  ['Who sees my rating?', 'The staff member and the admin. Ratings of two stars or less are flagged so the admin reviews them.'],
];

function SectionHead({ eyebrow, title, lead }) {
  return (
    <div className="mb-12 max-w-[640px]">
      <h2 className="font-display text-[clamp(32px,3.8vw,48px)] leading-[1.08]">{title}</h2>
      {lead && <p className="mt-4 text-[16px] leading-[26px] text-secondary">{lead}</p>}
    </div>
  );
}

/** The four steps on one route line, the same line a ticket shows. */
function Steps() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8">
      <SectionHead eyebrow="The four steps" title="One request, four people, one record" />
      <ol className="relative">
        <span aria-hidden="true" className="absolute bottom-6 left-[11px] top-6 w-px bg-line-strong" />
        {STEPS.map((s) => (
          <li key={s.n} className="relative grid gap-8 pb-16 pl-12 last:pb-0 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-20">
            <span aria-hidden="true" className="absolute left-0 top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-accent bg-body">
              <span className="h-2 w-2 rounded-full bg-accent" />
            </span>
            <div>
              <h3 className="mt-2 text-[24px] leading-[1.25] text-primary">{s.title}</h3>
              <p className="mt-3 max-w-[480px] text-[16px] leading-[26px] text-secondary">{s.body}</p>
            </div>
            <div className="w-full max-w-[420px]">
              <StepVisual kind={s.visual} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Rules() {
  return (
    <section className="border-t border-line bg-paper/60">
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8">
        <SectionHead eyebrow="Status rules" title="Who can move a request, and when" lead="The server checks every move. Any other move is refused, and each change is saved with who made it and when." />
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                <th className="px-6 py-4 font-normal">Move</th>
                <th className="px-4 py-4 font-normal">Who</th>
                <th className="px-6 py-4 font-normal">Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {RULES.map(([from, to, who, rule, a, b]) => (
                <tr key={from + to} className="transition-colors hover:bg-raised">
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="tag text-primary">
                      <span className="dot" style={{ background: STATUS_TONE[a] }} />
                      {from}
                    </span>
                    <span className="mx-2 text-muted">to</span>
                    <span className="tag text-primary">
                      <span className="dot" style={{ background: STATUS_TONE[b] }} />
                      {to}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-primary">{who}</td>
                  <td className="px-6 py-4 text-secondary">{rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Deadlines() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8">
        <SectionHead eyebrow="Deadlines" title="Priority sets the deadline the moment a request is raised" lead="An hourly check flags anything past its deadline, so slow departments show up in the numbers." />
        <ul className="divide-y divide-line border-y border-line">
          {DEADLINES.map(([p, time, example, overdue, tone]) => (
            <li key={p} className="grid gap-2 py-6 sm:grid-cols-[160px_200px_minmax(0,1fr)_minmax(0,1fr)] sm:items-baseline sm:gap-6">
              <span className="tag text-[15px] text-primary">
                <span className="dot" style={{ background: tone }} />
                {p} priority
              </span>
              <span className="num text-[32px] leading-none tracking-[-0.02em] text-primary">{time}</span>
              <span className="text-[14px] text-secondary">{example}</span>
              <span className="text-[14px] text-secondary">If overdue: {overdue.toLowerCase()}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="border-t border-line bg-paper/60">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.5fr]">
        <SectionHead eyebrow="Questions" title="Questions students ask first" />
        <dl className="divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <div key={q} className="py-6">
              <dt className="text-[17px] text-primary">{q}</dt>
              <dd className="mt-2 max-w-[600px] text-[15px] leading-[24px] text-secondary">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function TryDemo() {
  return (
    <section id="demo" className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-20">
        <div>
          <h2 className="font-display text-[clamp(32px,3.8vw,48px)] leading-[1.08]">Walk a request through all four roles</h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-[26px] text-secondary">
            Log in as the student and raise a request, then as the admin to assign it, the service team to resolve it, and the student again to rate it. Each step alerts the next person.
          </p>
        </div>
        <DemoAccounts />
      </div>
    </section>
  );
}

export default function HowPage() {
  return (
    <MarketingLayout>
      <PageIntro
        eyebrow="How it works"
        title="From raised to rated, with an owner at every step"
        lead="A request moves through five states. Each one belongs to one person, and every move is saved with who made it and when."
        aside={
          <div className="flex justify-center lg:justify-end">
            <TicketJourney />
          </div>
        }
      >
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="#demo" className="btn-primary btn-lg" {...withSound}>
            Try the demo
          </a>
          <Link to="/features" className="btn-secondary btn-lg" {...withSound}>
            See the features
          </Link>
        </div>
      </PageIntro>
      <Steps />
      <Rules />
      <Deadlines />
      <Faq />
      <TryDemo />
      <Close />
    </MarketingLayout>
  );
}
