import MarketingLayout, { PageIntro } from './MarketingLayout';
import { Close, Deadlines, StepCard, STEPS } from './sections';
import { StackCards } from './parts';
import { STATUS_TONE } from '../../lib/constants';

const RULES = [
  ['Raised', 'Assigned', 'Admin', 'Picks a department and one staff member, and may correct the priority', 'raised', 'assigned'],
  ['Raised', 'Closed', 'Whoever raised it', 'Withdraws it before anyone is assigned', 'raised', 'closed'],
  ['Assigned', 'In progress', 'The assigned staff member', 'Nobody else on the team can start it', 'assigned', 'in_progress'],
  ['In progress', 'Resolved', 'The assigned staff member', 'Must write what was done', 'in_progress', 'resolved'],
  ['Resolved', 'Closed', 'Whoever raised it', 'Confirms the fix and rates it from 1 to 5', 'resolved', 'closed'],
  ['Resolved', 'In progress', 'Whoever raised it', 'Reopens it, saying what is still wrong', 'resolved', 'in_progress'],
];

const FAQ = [
  ['What if nobody picks up my request?', 'Every request has a deadline from the moment it is raised. An hourly check flags anything past it on the admin dashboard, and overdue high-priority requests are emailed to the head of that department.'],
  ['Can I see who is working on it?', 'Yes. The ticket shows the department, the staff member and every change with the time and a note. You also get an alert each time it moves.'],
  ['What if it is not really fixed?', 'Reopen it from the ticket and say what is still wrong. It goes back to the same person, and the deadline keeps counting.'],
  ['Who sees my rating?', 'The staff member and the admin. Ratings of two stars or less are flagged so the admin reviews them.'],
];

function Rules() {
  return (
    <section className="border-t border-line bg-paper/60">
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8">
        <p className="mono mb-4 text-xs text-muted">Status rules</p>
        <h2 className="font-display max-w-[700px] text-[clamp(32px,3.8vw,50px)] leading-[1.06]">Who can move a request, and when</h2>
        <p className="mt-4 max-w-[560px] text-[16px] leading-[26px] text-secondary">The server enforces every rule. Any other move is refused, and each change is saved with who made it and when.</p>
        <div className="card mt-12 overflow-x-auto">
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

function Faq() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <p className="mono mb-4 text-xs text-muted">Questions</p>
          <h2 className="font-display text-[clamp(32px,3.8vw,50px)] leading-[1.06]">Questions students ask first</h2>
        </div>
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

export default function HowPage() {
  return (
    <MarketingLayout>
      <PageIntro
        eyebrow="How it works"
        title="From raised to rated in four steps"
        lead="A request moves through five states, each owned by one person. Scroll through the steps, then see the exact rules the server enforces."
      />
      <section className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8">
        <StackCards
          items={STEPS}
          render={(s) => <StepCard step={s} />}
        />
      </section>
      <Rules />
      <Deadlines />
      <Faq />
      <Close />
    </MarketingLayout>
  );
}
