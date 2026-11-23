import { useAuth } from '../../context/AuthContext';
import { PageHeader, StatCard } from '../../components/ui';
import { LatestNotices, RequestList, Section, useFetch } from './widgets';

export default function StaffDashboard() {
  const { user } = useAuth();
  const { data: stats } = useFetch('/requests/stats/summary');

  return (
    <div>
      <PageHeader title="My queue" meta={user.department?.name} />

      <div className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="To start" value={stats?.byStatus?.assigned} hint="assigned to you" />
        <StatCard label="In progress" value={stats?.byStatus?.in_progress} hint="started by you" />
        <StatCard label="Overdue" value={stats?.overdue} hint="past the deadline" tone={stats?.overdue ? 'var(--c-danger)' : undefined} />
        <StatCard label="Resolved" value={(stats?.byStatus?.resolved || 0) + (stats?.byStatus?.closed || 0)} hint="all time" />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Section title="Next up, by priority and deadline" to="/requests">
          <RequestList url="/requests/assigned?status=assigned,in_progress&sort=priority&limit=8" empty="Nothing assigned to you right now" showRaiser />
        </Section>
        <Section title="Latest notices" to="/notices">
          <LatestNotices />
        </Section>
      </div>
    </div>
  );
}
