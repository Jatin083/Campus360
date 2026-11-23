import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ITEM_TYPES, fmtDate } from '../lib/constants';
import { Alert, Field, Modal, PageLoader, Spinner } from '../components/ui';
import { ItemImage } from './LostFound';

export default function LostFoundDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api
      .get(`/lostfound/${id}`)
      .then((r) => setItem(r.data))
      .catch((e) => setError(errMsg(e)));
  }, [id]);

  const act = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (!item) return error ? <Alert>{error}</Alert> : <PageLoader />;

  const isPoster = item.postedBy?._id === user._id;
  const canManage = isPoster || user.role === 'admin';
  const alreadyClaimed = item.claims.some((c) => c.by?._id === user._id);

  return (
    <div className="mx-auto max-w-[960px]">
      <Link to="/lost-found" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-secondary transition-colors hover:text-primary">
        <ArrowLeft size={14} strokeWidth={1.5} /> Lost and found
      </Link>
      <div className="card grid overflow-hidden md:grid-cols-2">
        <ItemImage item={item} className="aspect-[4/3] w-full md:aspect-auto md:h-full" />
        <div className="p-6 sm:p-8">
          <p className="text-[13px]">
            <span className={item.kind === 'lost' ? 'text-danger' : 'text-accent'}>{item.kind === 'lost' ? 'Lost' : 'Found'}</span>
            <span className="text-muted">
              {' '}
              · {ITEM_TYPES[item.itemType]} · {item.status}
            </span>
          </p>
          <h1 className="mt-2 text-[26px] leading-[1.2] tracking-[-0.01em]">{item.title}</h1>
          {item.description && <p className="mt-3 text-sm leading-[22px] text-secondary">{item.description}</p>}
          <dl className="mt-6 divide-y divide-line border-y border-line text-[13px]">
            {[
              ['Where', item.location],
              ['When', fmtDate(item.date, false)],
              ['Posted by', item.postedBy?.name],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5">
                <dt className="text-secondary">{k}</dt>
                <dd className="text-right text-primary">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 space-y-3">
            <Alert>{error}</Alert>
            {!isPoster && item.status !== 'returned' && !alreadyClaimed && (
              <>
                <Field label={item.kind === 'found' ? 'This is mine. How can you tell' : 'I found it. Where can they collect it'}>
                  <textarea
                    className="input"
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={item.kind === 'found' ? 'A detail only the owner would know' : 'Handed in at the security desk'}
                  />
                </Field>
                <button className="btn-primary w-full" disabled={busy || !message.trim()} onClick={() => act(async () => setItem((await api.post(`/lostfound/${id}/claim`, { message })).data))}>
                  {busy ? <Spinner className="border-white/30 border-t-white" /> : item.kind === 'found' ? 'Claim this item' : 'I found it'}
                </button>
              </>
            )}
            {alreadyClaimed && <Alert kind="ok">You responded to this post. The poster has been told</Alert>}
            {canManage && item.status !== 'returned' && (
              <button className="btn-primary w-full" disabled={busy} onClick={() => act(async () => setItem((await api.patch(`/lostfound/${id}/returned`)).data))}>
                Mark as returned
              </button>
            )}
            {canManage && (
              <button className="btn-ghost w-full" disabled={busy} onClick={() => setConfirmDelete(true)}>
                Delete post
              </button>
            )}
          </div>
        </div>
      </div>

      {canManage && item.claims.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-[15px]">
            Responses <span className="mono text-muted">{item.claims.length}</span>
          </h2>
          <ul className="card divide-y divide-line">
            {item.claims.map((c) => (
              <li key={c._id} className="px-5 py-4">
                <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-primary">
                  {c.by?.name}
                  <span className="mono text-xs text-muted">{fmtDate(c.at)}</span>
                </p>
                <p className="text-xs text-muted">{c.by?.email}</p>
                <p className="mt-1.5 text-sm text-secondary">{c.message}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this post">
        <div className="space-y-6">
          <p className="text-sm text-secondary">“{item.title}” and its responses will be removed. This cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setConfirmDelete(false)}>
              Keep it
            </button>
            <button
              className="btn-danger"
              onClick={() =>
                act(async () => {
                  await api.delete(`/lostfound/${id}`);
                  navigate('/lost-found');
                })
              }
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
