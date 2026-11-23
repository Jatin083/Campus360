import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PageHeader, StatCard } from '../../components/ui';
import { monthTitle } from '../../lib/constants';
import { RequestList, Section, useFetch } from './widgets';

export default function AdminDashboard() {
  const { data: stats } = useFetch('/requests/stats/summary');

  return (
    <div>
      <PageHeader
        title="Overview"
        meta={monthTitle()}
        action={
          <>
            <Link to="/notices?new=1" className="btn-secondary">
              Post a notice
            </Link>
            <Link to="/analytics" className="btn-primary">
              Analytics
            </Link>
          </>
        }
      />

      <div className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="To assign" value={stats?.byStatus?.raised} hint="new requests" tone={stats?.byStatus?.raised ? 'var(--c-accent)' : undefined} />
        <StatCard label="Open" value={stats?.open} hint="across all departments" />
        <StatCard label="Overdue" value={stats?.overdue} hint="past the deadline" tone={stats?.overdue ? 'var(--c-danger)' : undefined} />
        <StatCard label="Closed" value={stats?.byStatus?.closed} hint="all time" />
      </div>

      <div className="grid gap-10 xl:grid-cols-2">
        <Section title="New requests to assign" to="/requests?status=raised">
          <RequestList url="/requests?status=raised&limit=6" empty="Every request has an owner" showRaiser />
        </Section>
        <Section title="Overdue" to="/requests?overdue=true">
          <RequestList url="/requests?overdue=true&status=raised,assigned,in_progress&limit=6" empty="Nothing is past its deadline" showRaiser />
        </Section>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['/admin/users', 'Users'],
          ['/admin/departments', 'Departments'],
          ['/admin/facilities', 'Facilities'],
          ['/bookings', 'All bookings'],
        ].map(([to, label]) => (
          <Link key={to} to={to} className="card group flex h-14 items-center justify-between px-5 text-sm transition-colors hover:bg-raised">
            {label}
            <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}
