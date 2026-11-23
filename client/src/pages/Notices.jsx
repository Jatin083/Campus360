import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, Megaphone, Pin, Plus } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ROLES, fmtDate, timeAgo } from '../lib/constants';
import { EASE } from '../lib/motion';
import { Alert, Chips, Empty, Field, Modal, PageHeader, PageLoader, Segmented, Spinner, ToggleChips } from '../components/ui';

const blank = { title: '', body: '', kind: 'notice', eventDate: '', expiresAt: '', pinned: false, audience: { roles: [], departments: [], years: [] } };

function toggle(list, v) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function NoticeForm({ initial, onSaved, onClose, isAdmin }) {
  const [form, setForm] = useState(initial);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/departments').then((r) => setDepartments(r.data));
  }, []);

  const setAud = (k, v) => setForm({ ...form, audience: { ...form.audience, [k]: toggle(form.audience[k], v) } });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = { ...form, eventDate: form.kind === 'event' ? form.eventDate || null : null, expiresAt: form.expiresAt || null };
      const res = initial._id ? await api.patch(`/notices/${initial._id}`, payload) : await api.post('/notices', payload);
      onSaved(res.data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Alert>{error}</Alert>
      <Segmented id="kind" value={form.kind} onChange={(kind) => setForm({ ...form, kind })} options={[['notice', 'Notice'], ['event', 'Event']]} />
      <Field label="Title">
        <input className="input" required maxLength={150} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </Field>
      <Field label="Message">
        <textarea className="input min-h-28" required maxLength={5000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <AnimatePresence initial={false}>
          {form.kind === 'event' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Field label="Event date and time">
                <input className="input" type="datetime-local" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
              </Field>
            </motion.div>
          )}
        </AnimatePresence>
        <Field label="Hide after, optional">
          <input className="input" type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
        </Field>
      </div>

      <fieldset className="space-y-4 rounded-[14px] border border-line p-4">
        <legend className="px-1 text-[13px] text-secondary">Who sees it. Leave a row empty to include everyone</legend>
        <div>
          <p className="mb-2 text-xs text-muted">Roles</p>
          <ToggleChips values={form.audience.roles} onToggle={(v) => setAud('roles', v)} options={Object.entries(ROLES)} />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted">Departments</p>
          <ToggleChips values={form.audience.departments} onToggle={(v) => setAud('departments', v)} options={departments.map((d) => [d._id, d.name])} />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted">Year, students only</p>
          <ToggleChips values={form.audience.years} onToggle={(v) => setAud('years', v)} options={[1, 2, 3, 4, 5].map((y) => [y, `Year ${y}`])} />
        </div>
      </fieldset>

      {isAdmin && (
        <label className="flex items-center gap-2.5 text-sm text-primary">
          <input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} />
          Pin to the top
        </label>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-primary" disabled={busy}>
          {busy ? <Spinner className="border-white/30 border-t-white" /> : initial._id ? 'Save' : 'Post'}
        </button>
      </div>
    </form>
  );
}

function audienceText(a) {
  const parts = [];
  if (a.roles?.length) parts.push(a.roles.map((r) => ROLES[r]).join(', '));
  if (a.departments?.length) parts.push(a.departments.map((d) => d.name || 'Department').join(', '));
  if (a.years?.length) parts.push(`Year ${a.years.join(', ')}`);
  return parts.length ? parts.join(' · ') : 'Everyone';
}

export default function Notices() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [notices, setNotices] = useState(null);
  const [kind, setKind] = useState('');
  const [mine, setMine] = useState(false);
  const [editing, setEditing] = useState(params.get('new') ? blank : null);
  const [removing, setRemoving] = useState(null);
  const canPost = ['faculty', 'admin'].includes(user.role);

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (kind) q.set('kind', kind);
    if (mine) q.set('mine', 'true');
    api.get(`/notices?${q}`).then((r) => setNotices(r.data));
  }, [kind, mine]);
  useEffect(() => {
    load();
  }, [load]);

  const close = () => {
    setEditing(null);
    if (params.get('new')) setParams({});
  };

  const edit = (n) =>
    setEditing({
      _id: n._id,
      title: n.title,
      body: n.body,
      kind: n.kind,
      pinned: n.pinned,
      eventDate: n.eventDate ? n.eventDate.slice(0, 16) : '',
      expiresAt: n.expiresAt ? n.expiresAt.slice(0, 10) : '',
      audience: { roles: n.audience.roles, departments: n.audience.departments.map((d) => d._id || d), years: n.audience.years },
    });

  const remove = async () => {
    await api.delete(`/notices/${removing._id}`);
    setRemoving(null);
    load();
  };

  return (
    <div>
      <PageHeader
        title="Notices"
        subtitle="Announcements and events for your role, department and year"
        action={
          canPost && (
            <button className="btn-primary" onClick={() => setEditing(blank)}>
              <Plus size={16} strokeWidth={1.5} /> Post a notice
            </button>
          )
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <Chips value={kind} onChange={setKind} options={[['', 'All'], ['notice', 'Notices'], ['event', 'Events']]} />
        {canPost && (
          <label className="ml-auto flex items-center gap-2 text-[13px] text-secondary">
            <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Posted by me
          </label>
        )}
      </div>

      {!notices ? (
        <PageLoader />
      ) : notices.length === 0 ? (
        <Empty icon={Megaphone} title="No notices" hint="New announcements for you will appear here" />
      ) : (
        <motion.div layout className="grid gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {notices.map((n, i) => {
              const own = user.role === 'admin' || n.postedBy?._id === user._id;
              return (
                <motion.article
                  layout
                  key={n._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.41, ease: EASE, delay: Math.min(i, 5) * 0.05 } }}
                  exit={{ opacity: 0 }}
                  className={`card flex flex-col p-6 ${n.pinned ? 'md:col-span-2' : ''}`}
                >
                  <div className="flex items-center gap-3 text-xs text-muted">
                    {n.pinned && (
                      <span className="inline-flex items-center gap-1 text-accent">
                        <Pin size={12} strokeWidth={1.5} /> Pinned
                      </span>
                    )}
                    <span>{n.kind === 'event' ? 'Event' : 'Notice'}</span>
                    <span className="mono ml-auto">{timeAgo(n.createdAt)}</span>
                  </div>
                  <h3 className={`mt-3 leading-[1.3] ${n.pinned ? 'text-xl' : 'text-[17px]'}`}>{n.title}</h3>
                  {n.eventDate && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-primary">
                      <CalendarDays size={14} strokeWidth={1.5} className="text-muted" />
                      {fmtDate(n.eventDate)}
                    </p>
                  )}
                  <p className="mt-3 max-w-[640px] whitespace-pre-line text-sm leading-[22px] text-secondary">{n.body}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-6 text-xs text-muted">
                    <span>{n.postedBy?.name}</span>
                    <span>For {audienceText(n.audience).toLowerCase()}</span>
                    {n.expiresAt && <span className="mono">until {fmtDate(n.expiresAt, false)}</span>}
                    {canPost && own && (
                      <span className="ml-auto flex gap-1">
                        <button className="btn-ghost h-7 px-2 text-xs" onClick={() => edit(n)}>
                          Edit
                        </button>
                        <button className="btn-ghost h-7 px-2 text-xs" onClick={() => setRemoving(n)}>
                          Delete
                        </button>
                      </span>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <Modal open={!!editing} onClose={close} title={editing?._id ? 'Edit notice' : 'Post a notice'} wide>
        {editing && (
          <NoticeForm
            initial={editing}
            isAdmin={user.role === 'admin'}
            onClose={close}
            onSaved={() => {
              close();
              load();
            }}
          />
        )}
      </Modal>

      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Delete this notice">
        {removing && (
          <div className="space-y-6">
            <p className="text-sm text-secondary">“{removing.title}” will be removed for everyone. This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setRemoving(null)}>
                Keep it
              </button>
              <button className="btn-danger" onClick={remove}>
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
