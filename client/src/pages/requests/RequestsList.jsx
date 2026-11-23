import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Inbox, Plus, Search } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, PRIORITIES, STATUSES } from '../../lib/constants';
import { stagger } from '../../lib/motion';
import RequestCard from '../../components/RequestCard';
import { Empty, PageHeader, PageLoader, Pagination } from '../../components/ui';

export default function RequestsList() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [q, setQ] = useState(params.get('q') || '');

  const endpoint = { student: '/requests/my', faculty: '/requests/my', staff: '/requests/assigned', admin: '/requests' }[user.role];
  const title = { student: 'My requests', faculty: 'My requests', staff: 'Assigned to me', admin: 'Requests' }[user.role];
  const canRaise = ['student', 'faculty'].includes(user.role);

  useEffect(() => {
    setData(null);
    const query = new URLSearchParams(params);
    if (user.role === 'staff' && !query.get('sort')) query.set('sort', 'priority');
    api.get(`${endpoint}?${query.toString()}`).then((r) => setData(r.data));
  }, [params, endpoint, user.role]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next);
  };

  return (
    <div>
      <PageHeader
        title={title}
        meta={data ? data.total : undefined}
        action={
          canRaise && (
            <Link to="/requests/new" className="btn-primary">
              <Plus size={16} strokeWidth={1.5} /> Raise a request
            </Link>
          )
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form
          className="relative w-full sm:w-64"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter('q', q.trim());
          }}
        >
          <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Search" aria-label="Search by title" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <div className="flex w-full gap-2 sm:w-auto">
          <select className="input min-w-0 flex-1 sm:w-40 sm:flex-none" aria-label="Status" value={params.get('status') || ''} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">Any status</option>
            <option value="raised,assigned,in_progress">Open</option>
            {Object.entries(STATUSES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select className="input min-w-0 flex-1 sm:w-44 sm:flex-none" aria-label="Category" value={params.get('category') || ''} onChange={(e) => setFilter('category', e.target.value)}>
            <option value="">Any category</option>
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select className="input min-w-0 flex-1 sm:w-36 sm:flex-none" aria-label="Priority" value={params.get('priority') || ''} onChange={(e) => setFilter('priority', e.target.value)}>
            <option value="">Any priority</option>
            {Object.entries(PRIORITIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        {user.role === 'admin' && (
          <div className="flex gap-2 xl:ml-auto">
            <button className="chip" aria-pressed={params.get('overdue') === 'true'} onClick={() => setFilter('overdue', params.get('overdue') === 'true' ? '' : 'true')}>
              Overdue
            </button>
            <button className="chip" aria-pressed={params.get('flagged') === 'true'} onClick={() => setFilter('flagged', params.get('flagged') === 'true' ? '' : 'true')}>
              Rated 2 or less
            </button>
          </div>
        )}
      </div>

      {!data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Empty
          icon={Inbox}
          title="No requests found"
          hint={params.toString() ? 'Try removing a filter' : canRaise ? 'When something on campus needs fixing, raise a request here' : 'New work will show up here'}
          action={canRaise && <Link to="/requests/new" className="btn-primary">Raise a request</Link>}
        />
      ) : (
        <>
          <div className="card @container overflow-hidden">
            <div className="hidden h-10 items-center gap-4 border-b border-line bg-body px-5 text-xs text-muted @lg:flex">
              <span className="hidden w-[88px] shrink-0 @2xl:block">Ticket</span>
              <span className="flex-1">Request</span>
              <span className="w-[124px] shrink-0">Status</span>
              <span className="w-[84px] shrink-0 text-right">Deadline</span>
              <span className="w-4 shrink-0" />
            </div>
            <motion.ul className="divide-y divide-line" variants={stagger} initial="initial" animate="animate" key={params.toString()}>
              {data.items.map((r) => (
                <RequestCard key={r._id} r={r} showRaiser={user.role !== 'student'} />
              ))}
            </motion.ul>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(p) => setFilter('page', String(p))} />
        </>
      )}
    </div>
  );
}
