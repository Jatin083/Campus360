import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/ui';
import { monthTitle } from '../../lib/constants';
import { LatestNotices, RequestList, Section, UpcomingBookings } from './widgets';

export default function FacultyDashboard() {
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
            <Link to="/bookings" className="btn-primary">
              Book a lab or hall
            </Link>
          </>
        }
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <Section title="My lab and hall bookings" to="/bookings">
            <UpcomingBookings />
          </Section>
          <Section title="My requests" to="/requests" linkText="Raise or view">
            <RequestList url="/requests/my?limit=5" empty="You have not raised any requests" />
          </Section>
        </div>
        <Section title="Notices I posted" to="/notices">
          <LatestNotices url="/notices?mine=true&limit=4" />
        </Section>
      </div>
    </div>
  );
}
