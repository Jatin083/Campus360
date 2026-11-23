import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, MapPin } from 'lucide-react';
import api, { errMsg, fileUrl } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { CATEGORIES, PRIORITIES, PRIORITY_TONE, ROLES, STATUSES, STATUS_TONE, SLA_TEXT, fmtDate, slaLeft, ticketNo } from '../../lib/constants';
import { EASE, spring } from '../../lib/motion';
import { Alert, Field, PageLoader, Spinner, Stars } from '../../components/ui';
import TicketRoute from '../../components/TicketRoute';

const OPEN = ['raised', 'assigned', 'in_progress'];

function Timeline({ history }) {
  return (
    <ol className="space-y-0">
      {[...history].reverse().map((h, i) => (
        <li key={`${h.status}-${h.at}`} className="relative flex gap-4 pb-6 last:pb-0">
          <div className="relative flex w-3 shrink-0 justify-center">
            <span className="relative z-10 mt-1.5 h-2 w-2 rounded-full" style={{ background: STATUS_TONE[h.status] }} />
            {i < history.length - 1 && <span className="absolute top-4 h-full w-px bg-line" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p className="text-sm text-primary">{STATUSES[h.status]}</p>
              <span className="mono text-xs text-muted">{fmtDate(h.at)}</span>
            </div>
            {h.note && <p className="mt-0.5 text-[13px] text-secondary">{h.note}</p>}
            {h.by && (
              <p className="mt-0.5 text-xs text-muted">
                {h.by.name}, {ROLES[h.by.role]?.toLowerCase()}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function AssignPanel({ request, onDone }) {
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [department, setDepartment] = useState(request.department?._id || '');
  const [assignedTo, setAssignedTo] = useState(request.assignedTo?._id || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/departments?type=service').then((r) => setDepartments(r.data));
  }, []);
  useEffect(() => {
    if (!department) {
      setStaff([]);
      return;
    }
    api.get(`/users/staff?department=${department}`).then((r) => setStaff(r.data));
  }, [department]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.patch(`/requests/${request._id}/assign`, { department, assignedTo, note: note || undefined });
      onDone(res.data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h3 className="text-[15px]">{request.status === 'assigned' ? 'Reassign' : 'Assign'}</h3>
      <Alert>{error}</Alert>
      <Field label="Department">
        <select
          className="input"
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setAssignedTo('');
          }}
          required
        >
          <option value="">Choose</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Staff member">
        <select className="input" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} required disabled={!department}>
          <option value="">{department && !staff.length ? 'No staff in this department' : 'Choose'}</option>
          {staff.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Note, optional">
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <button className="btn-primary w-full" disabled={busy || !assignedTo}>
        {busy ? <Spinner className="border-white/30 border-t-white" /> : 'Assign'}
      </button>
    </form>
  );
}

function StatusPanel({ request, user, onDone }) {
  const [note, setNote] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const move = async (status, extra = {}) => {
    setBusy(true);
    setError('');
    try {
      const res = await api.patch(`/requests/${request._id}/status`, { status, note: note || undefined, ...extra });
      setNote('');
      onDone(res.data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const isAssignee = request.assignedTo?._id === user._id;
  const isRaiser = request.raisedBy?._id === user._id;

  if (isAssignee && request.status === 'assigned') {
    return (
      <div className="space-y-4">
        <h3 className="text-[15px]">Start work</h3>
        <Alert>{error}</Alert>
        <Field label="Note, optional">
          <input className="input" placeholder="Visiting at 3 pm" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <button className="btn-primary w-full" disabled={busy} onClick={() => move('in_progress')}>
          Mark in progress
        </button>
      </div>
    );
  }

  if (isAssignee && request.status === 'in_progress') {
    return (
      <div className="space-y-4">
        <h3 className="text-[15px]">Resolve</h3>
        <Alert>{error}</Alert>
        <Field label="What was done" hint="Required. The person who raised it will see this">
          <textarea className="input min-h-24" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <button className="btn-primary w-full" disabled={busy || !note.trim()} onClick={() => move('resolved')}>
          Mark resolved
        </button>
      </div>
    );
  }

  if (isRaiser && request.status === 'resolved') {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-[15px]">Is it fixed</h3>
          <p className="mt-1 text-[13px] text-secondary">Confirm and rate the service, or reopen it</p>
        </div>
        <Alert>{error}</Alert>
        <div>
          <span className="label">Your rating</span>
          <Stars value={rating} onChange={setRating} size={26} />
        </div>
        <Field label="Comment, optional">
          <textarea className="input" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
        </Field>
        <button className="btn-primary w-full" disabled={busy || !rating} onClick={() => move('closed', { rating, comment: comment || undefined })}>
          Confirm and close
        </button>
        <div className="space-y-3 border-t border-line pt-5">
          <Field label="Still broken? Say what is wrong">
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <button className="btn-secondary w-full" disabled={busy || !note.trim()} onClick={() => move('in_progress')}>
            Reopen
          </button>
        </div>
      </div>
    );
  }
  return null;
}

export default function RequestDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { pushToast } = useNotifications();
  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState(null);

  const load = useCallback(() => {
    api
      .get(`/requests/${id}`)
      .then((r) => setRequest(r.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  const onDone = (updated) => {
    setRequest(updated);
    pushToast({ title: `${ticketNo(updated._id)} updated`, message: `Now ${STATUSES[updated.status].toLowerCase()}` });
  };

  const review = async () => {
    const res = await api.patch(`/requests/${id}/rating/review`);
    setRequest(res.data);
  };

  if (error) return <Alert>{error}</Alert>;
  if (!request) return <PageLoader />;

  const open = OPEN.includes(request.status);
  const overdue = open && (request.overdue || new Date(request.dueAt) < new Date());
  const showAssign = user.role === 'admin' && ['raised', 'assigned'].includes(request.status);
  const hasStatusPanel =
    (request.assignedTo?._id === user._id && ['assigned', 'in_progress'].includes(request.status)) ||
    (request.raisedBy?._id === user._id && request.status === 'resolved');

  const facts = [
    ['Raised by', `${request.raisedBy?.name}, ${ROLES[request.raisedBy?.role]?.toLowerCase()}`],
    ['Raised', fmtDate(request.createdAt)],
    ['Department', request.department?.name || 'Not routed'],
    ['Assigned to', request.assignedTo?.name || 'Nobody yet'],
    ['Priority', <span key="p" style={request.priority === 'high' ? { color: PRIORITY_TONE.high } : undefined}>{PRIORITIES[request.priority]}, {SLA_TEXT[request.priority]}</span>],
    ['Due', fmtDate(request.dueAt)],
    ...(request.resolvedAt ? [['Resolved', fmtDate(request.resolvedAt)]] : []),
    ...(request.closedAt ? [['Closed', fmtDate(request.closedAt)]] : []),
  ];

  return (
    <div>
      <Link to="/requests" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-secondary transition-colors hover:text-primary">
        <ArrowLeft size={14} strokeWidth={1.5} /> Requests
      </Link>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="order-1 space-y-8 xl:order-none xl:col-start-1">
          {/* The ticket: this product's one moment */}
          <article className="overflow-hidden rounded-[18px] border border-line bg-surface" style={{ boxShadow: 'var(--shadow-float)' }}>
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <span className="mono text-[13px] text-muted">{ticketNo(request._id)}</span>
              <span className="flex items-center gap-4">
                {request.escalated && <span className="tag text-danger">Escalated</span>}
                <span className={`mono text-xs ${overdue ? 'text-danger' : 'text-muted'}`}>{open ? slaLeft(request.dueAt) : STATUSES[request.status]}</span>
              </span>
            </div>
            <div className="px-6 pb-8 pt-6">
              <p className="text-[13px] text-secondary">{CATEGORIES[request.category]}</p>
              <h1 className="mt-1 text-[26px] leading-[1.2] tracking-[-0.01em]">{request.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-secondary">
                <MapPin size={14} strokeWidth={1.5} /> {request.location}
              </p>
              <p className="mt-5 max-w-[640px] whitespace-pre-line text-[15px] leading-[24px] text-primary">{request.description}</p>

              {request.images?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {request.images.map((src, i) => (
                    <button key={src} onClick={() => setLightbox(fileUrl(src))} className="group h-28 w-28 overflow-hidden rounded-[10px] border border-line">
                      <img src={fileUrl(src)} alt={`Photo ${i + 1} of the problem`} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-10">
                <TicketRoute status={request.status} history={request.history} />
              </div>
            </div>

            <AnimatePresence initial={false}>
              {(request.resolutionNote || request.rating?.stars) && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.41, ease: EASE }}>
                  <div className="ticket-edge" />
                  <div className="grid gap-6 bg-body px-6 py-5 sm:grid-cols-2">
                    {request.resolutionNote && (
                      <div>
                        <p className="text-xs text-muted">Resolution</p>
                        <p className="mt-1 text-sm text-primary">{request.resolutionNote}</p>
                      </div>
                    )}
                    {request.rating?.stars && (
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs text-muted">Feedback</p>
                          {request.rating.flagged && (
                            <span className={`text-xs ${request.rating.reviewed ? 'text-muted' : 'text-danger'}`}>{request.rating.reviewed ? 'Reviewed' : 'Needs review'}</span>
                          )}
                        </div>
                        <div className="mt-1.5">
                          <Stars value={request.rating.stars} size={16} />
                        </div>
                        {request.rating.comment && <p className="mt-1.5 text-sm text-primary">{request.rating.comment}</p>}
                        {user.role === 'admin' && request.rating.flagged && !request.rating.reviewed && (
                          <button className="btn-secondary mt-3 h-8" onClick={review}>
                            Mark as reviewed
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        </div>

        <section className="order-3 xl:order-none xl:col-start-1">
          <h2 className="mb-4 text-[15px]">History</h2>
          <div className="card p-6">
            <Timeline history={request.history} />
          </div>
        </section>

        <aside className="order-2 space-y-4 xl:order-none xl:sticky xl:top-20 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:self-start">
          <AnimatePresence mode="popLayout">
            {(showAssign || hasStatusPanel) && (
              <motion.div key={request.status} className="card p-5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: spring }} exit={{ opacity: 0 }}>
                {showAssign ? <AssignPanel request={request} onDone={onDone} /> : <StatusPanel request={request} user={user} onDone={onDone} />}
              </motion.div>
            )}
          </AnimatePresence>
          <dl className="card divide-y divide-line text-[13px]">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3">
                <dt className="text-secondary">{k}</dt>
                <dd className="text-right text-primary">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <motion.img src={lightbox} alt="" className="max-h-[90vh] max-w-full rounded-[14px]" initial={{ scale: 0.96 }} animate={{ scale: 1, transition: spring }} exit={{ scale: 0.96 }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
