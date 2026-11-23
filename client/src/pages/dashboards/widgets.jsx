import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Pin } from 'lucide-react';
import api from '../../lib/api';
import { fmtDate, fmtDay, timeAgo } from '../../lib/constants';
import { stagger } from '../../lib/motion';
import RequestCard from '../../components/RequestCard';
import { Skeleton } from '../../components/ui';

export function useFetch(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get(url)
      .then((r) => alive && setData(r.data))
      .catch(() => alive && setData(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps]);
  return { data, loading, setData };
}

export function Section({ title, to, linkText = 'View all', children, className = '' }) {
  return (
    <section className={className}>
      <div className="mb-3 flex h-8 items-center justify-between">
        <h2 className="text-[15px]">{title}</h2>
        {to && (
          <Link to={to} className="text-[13px] text-secondary transition-colors hover:text-primary">
            {linkText}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Muted({ children }) {
  return <p className="card px-5 py-8 text-center text-sm text-muted">{children}</p>;
}

function ListSkeleton({ rows = 3 }) {
  return (
    <div className="card divide-y divide-line">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

export function RequestList({ url, empty, showRaiser }) {
  const { data, loading } = useFetch(url);
  if (loading) return <ListSkeleton />;
  if (!data?.items?.length) return <Muted>{empty}</Muted>;
  return (
    <motion.ul className="card @container divide-y divide-line overflow-hidden" variants={stagger} initial="initial" animate="animate">
      {data.items.map((r) => (
        <RequestCard key={r._id} r={r} showRaiser={showRaiser} />
      ))}
    </motion.ul>
  );
}

export function UpcomingBookings() {
  const { data, loading } = useFetch('/bookings/my?upcoming=true');
  if (loading) return <ListSkeleton rows={2} />;
  if (!data?.length) return <Muted>No upcoming bookings</Muted>;
  return (
    <ul className="card divide-y divide-line">
      {data.slice(0, 4).map((b) => (
        <li key={b._id} className="flex items-baseline gap-4 px-5 py-3.5">
          <span className="mono w-12 shrink-0 text-xs text-muted">{fmtDay(b.date)}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm text-primary">{b.facility?.name}</span>
            <span className="block truncate text-[13px] text-secondary">
              <span className="mono text-xs">
                {b.start}–{b.end}
              </span>{' '}
              · {b.purpose}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function LatestNotices({ url = '/notices?limit=4' }) {
  const { data, loading } = useFetch(url);
  if (loading) return <ListSkeleton rows={3} />;
  if (!data?.length) return <Muted>No notices right now</Muted>;
  return (
    <ul className="card divide-y divide-line">
      {data.slice(0, 4).map((n) => (
        <li key={n._id}>
          <Link to="/notices" className="block px-5 py-3.5 transition-colors hover:bg-raised">
            <span className="flex items-center gap-2">
              {n.pinned && <Pin size={12} strokeWidth={1.5} className="text-accent" aria-label="Pinned" />}
              <span className="truncate text-sm text-primary">{n.title}</span>
            </span>
            <span className="mono mt-0.5 block text-xs text-muted">
              {n.kind === 'event' && n.eventDate ? `Event · ${fmtDate(n.eventDate)}` : timeAgo(n.createdAt)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
