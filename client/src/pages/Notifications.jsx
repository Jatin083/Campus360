import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BellOff } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { fmtDate } from '../lib/constants';
import { rise, stagger } from '../lib/motion';
import { Empty, PageHeader } from '../components/ui';

export default function Notifications() {
  const { items, unread, markRead, markAllRead } = useNotifications();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[720px]">
      <PageHeader
        title="Notifications"
        meta={unread ? `${unread} unread` : undefined}
        action={
          unread > 0 && (
            <button className="btn-secondary" onClick={markAllRead}>
              Mark all read
            </button>
          )
        }
      />
      {items.length === 0 ? (
        <Empty icon={BellOff} title="No notifications yet" hint="Assignments, status changes, bookings and notices land here as they happen" />
      ) : (
        <motion.ul className="card divide-y divide-line overflow-hidden" variants={stagger} initial="initial" animate="animate">
          {items.map((n) => (
            <motion.li key={n._id} variants={rise}>
              <button
                className="flex w-full gap-4 px-5 py-4 text-left transition-colors hover:bg-raised"
                onClick={() => {
                  if (!n.read) markRead(n._id);
                  if (n.link) navigate(n.link);
                }}
              >
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-accent'}`} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className={`text-sm ${n.read ? 'text-secondary' : 'text-primary'}`}>{n.title}</span>
                    <span className="mono text-xs text-muted">{fmtDate(n.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] text-secondary">{n.message}</span>
                </span>
              </button>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
