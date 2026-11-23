import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { CATEGORIES, PRIORITY_TONE, STATUSES, STATUS_TONE, slaLeft, ticketNo, timeAgo } from '../lib/constants';
import { rise } from '../lib/motion';

const OPEN = ['raised', 'assigned', 'in_progress'];

/**
 * One request as a row. The parent list is a size container, so columns
 * appear as the list gets wider instead of squeezing the title.
 */
export default function RequestCard({ r, showRaiser = false }) {
  const open = OPEN.includes(r.status);
  const overdue = open && (r.overdue || new Date(r.dueAt) < new Date());
  return (
    <motion.li variants={rise}>
      <Link to={`/requests/${r._id}`} className="group flex items-center gap-4 px-5 py-4 transition-colors duration-150 hover:bg-raised">
        <span className="mono hidden w-[88px] shrink-0 text-xs text-muted @2xl:block">{ticketNo(r._id)}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="dot @lg:hidden" style={{ background: STATUS_TONE[r.status] }} aria-label={STATUSES[r.status]} />
            <span className="truncate text-sm text-primary">{r.title}</span>
          </span>
          <span className="mt-0.5 block truncate text-[13px] text-secondary">
            {CATEGORIES[r.category]} · {r.location}
            {showRaiser && r.raisedBy ? ` · ${r.raisedBy.name}` : ''}
            {r.assignedTo ? ` · ${r.assignedTo.name}` : ''}
          </span>
        </span>
        <span className="tag hidden w-[124px] shrink-0 @lg:inline-flex">
          <span className="dot" style={{ background: STATUS_TONE[r.status] }} />
          {STATUSES[r.status]}
          {r.priority === 'high' && open && <span style={{ color: PRIORITY_TONE.high }}>· High</span>}
        </span>
        <span className={`mono w-[84px] shrink-0 text-right text-xs ${overdue ? 'text-danger' : 'text-muted'}`}>
          {open ? slaLeft(r.dueAt) : timeAgo(r.updatedAt || r.createdAt)}
        </span>
        <ChevronRight size={16} strokeWidth={1.5} className="hidden shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 @lg:block" />
      </Link>
    </motion.li>
  );
}
