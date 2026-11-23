import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageHeader, StatCard } from '../../components/ui';
import { monthTitle } from '../../lib/constants';
import { LatestNotices, RequestList, Section, UpcomingBookings, useFetch } from './widgets';

export default function StudentDashboard() {
  const { data: stats } = useFetch('/requests/stats/summary');

  return (
    <div>
      <PageHeader
        title="Overview"
        meta={monthTitle()}
        action={
          <>
            <Link to="/bookings" className="btn-secondary">
              Book a room
            </Link>
            <Link to="/requests/new" className="btn-primary">
              <Plus size={16} strokeWidth={1.5} /> Raise a request
            </Link>
          </>
        }
      />

      <div className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Open" value={stats?.open} hint="raised, assigned or in progress" />
        <StatCard label="In progress" value={stats?.byStatus?.in_progress} hint="someone is on it" />
        <StatCard label="Waiting for you" value={stats?.byStatus?.resolved} hint="resolved, confirm and rate" tone={stats?.byStatus?.resolved ? 'var(--c-accent)' : undefined} />
        <StatCard label="Closed" value={stats?.byStatus?.closed} hint="all time" />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Section title="My open requests" to="/requests">
          <RequestList url="/requests/my?status=raised,assigned,in_progress,resolved&limit=6" empty="Nothing open. Raise a request when something needs fixing" />
        </Section>
        <div className="space-y-10">
          <Section title="Upcoming bookings" to="/bookings">
            <UpcomingBookings />
          </Section>
          <Section title="Latest notices" to="/notices">
            <LatestNotices />
          </Section>
        </div>
      </div>
    </div>
  );
}
