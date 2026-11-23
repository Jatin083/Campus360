import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Backpack, BookOpen, IdCard, KeyRound, Laptop, MapPin, Milk, Package, Plus, Search, Shirt, Wallet } from 'lucide-react';
import api, { errMsg, fileUrl } from '../lib/api';
import { ITEM_TYPES, timeAgo } from '../lib/constants';
import { rise, stagger } from '../lib/motion';
import { Alert, Chips, Empty, Field, Modal, PageHeader, PageLoader, Pagination, Segmented, Spinner } from '../components/ui';

const TYPE_ICON = { electronics: Laptop, id_card: IdCard, books: BookOpen, clothing: Shirt, keys: KeyRound, wallet: Wallet, bottle: Milk, other: Package };
const STATUS_TEXT = { open: 'Open', claimed: 'Claimed', returned: 'Returned' };

function PostForm({ onSaved, onClose }) {
  const [form, setForm] = useState({ kind: 'found', title: '', description: '', itemType: 'other', location: '', date: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => v && body.append(k, v));
      if (file) body.append('image', file);
      const res = await api.post('/lostfound', body);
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
      <Segmented id="lf-kind" value={form.kind} onChange={(kind) => setForm({ ...form, kind })} options={[['found', 'I found something'], ['lost', 'I lost something']]} />
      <Field label="What is it">
        <input className="input" required maxLength={120} placeholder="Black Milton water bottle" value={form.title} onChange={set('title')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type">
          <select className="input" value={form.itemType} onChange={set('itemType')}>
            {Object.entries(ITEM_TYPES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field label="When">
          <input className="input" type="date" value={form.date} onChange={set('date')} />
        </Field>
      </div>
      <Field label="Where">
        <input className="input" required placeholder="Library, second floor" value={form.location} onChange={set('location')} />
      </Field>
      <Field label="Details">
        <textarea className="input" maxLength={1000} value={form.description} onChange={set('description')} />
      </Field>
      <Field label="Photo, optional, up to 5 MB">
        <input className="input pt-1.5 text-[13px] file:mr-3 file:h-6 file:rounded-md file:border-0 file:bg-raised file:px-2 file:text-xs file:text-primary" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-primary" disabled={busy}>
          {busy ? <Spinner className="border-white/30 border-t-white" /> : 'Post'}
        </button>
      </div>
    </form>
  );
}

export function ItemImage({ item, className }) {
  const Icon = TYPE_ICON[item.itemType] || Backpack;
  return item.image ? (
    <img src={fileUrl(item.image)} alt={item.title} loading="lazy" className={`object-cover ${className}`} />
  ) : (
    <div className={`grid place-items-center bg-raised text-muted ${className}`}>
      <Icon size={32} strokeWidth={1.25} />
    </div>
  );
}

export default function LostFound() {
  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({ kind: '', itemType: '', q: '', status: '', mine: false, page: 1 });
  const [q, setQ] = useState('');
  const [posting, setPosting] = useState(false);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && p.set(k, String(v)));
    api.get(`/lostfound?${p}`).then((r) => setData(r.data));
  }, [filters]);
  useEffect(() => {
    load();
  }, [load]);

  const setF = (k, v) => setFilters({ ...filters, [k]: v, page: 1 });

  return (
    <div>
      <PageHeader
        title="Lost and found"
        subtitle="Post what you lost or found. Owners claim it, the poster marks it returned"
        action={
          <button className="btn-primary" onClick={() => setPosting(true)}>
            <Plus size={16} strokeWidth={1.5} /> Post an item
          </button>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <form
          className="relative w-full sm:w-64"
          onSubmit={(e) => {
            e.preventDefault();
            setF('q', q.trim());
          }}
        >
          <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Search" aria-label="Search items" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <Chips value={filters.kind} onChange={(v) => setF('kind', v)} options={[['', 'All'], ['lost', 'Lost'], ['found', 'Found']]} />
        <div className="flex w-full gap-2 sm:w-auto xl:ml-auto">
          <select className="input min-w-0 flex-1 sm:w-40 sm:flex-none" aria-label="Type" value={filters.itemType} onChange={(e) => setF('itemType', e.target.value)}>
            <option value="">Any type</option>
            {Object.entries(ITEM_TYPES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select className="input min-w-0 flex-1 sm:w-36 sm:flex-none" aria-label="Status" value={filters.status} onChange={(e) => setF('status', e.target.value)}>
            <option value="">Active</option>
            <option value="returned">Returned</option>
            <option value="all">All</option>
          </select>
          <button className="chip" aria-pressed={filters.mine} onClick={() => setF('mine', !filters.mine)}>
            Mine
          </button>
        </div>
      </div>

      {!data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Empty icon={Search} title="Nothing here" hint="Found something? Post it so its owner can claim it" />
      ) : (
        <>
          <motion.div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" variants={stagger} initial="initial" animate="animate" key={JSON.stringify(filters)}>
            {data.items.map((it) => (
              <motion.div key={it._id} variants={rise}>
                <Link to={`/lost-found/${it._id}`} className="card group block overflow-hidden transition-colors hover:border-line-strong">
                  <div className="overflow-hidden">
                    <ItemImage item={it} className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03]" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className={it.kind === 'lost' ? 'text-danger' : 'text-accent'}>{it.kind === 'lost' ? 'Lost' : 'Found'}</span>
                      <span className="text-muted">· {STATUS_TEXT[it.status]}</span>
                      <span className="mono ml-auto text-muted">{timeAgo(it.createdAt)}</span>
                    </div>
                    <p className="mt-2 truncate text-[15px] text-primary">{it.title}</p>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-[13px] text-secondary">
                      <MapPin size={13} strokeWidth={1.5} className="shrink-0" /> {it.location}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          <Pagination page={data.page} pages={data.pages} onChange={(p) => setFilters({ ...filters, page: p })} />
        </>
      )}

      <Modal open={posting} onClose={() => setPosting(false)} title="Post an item">
        {posting && (
          <PostForm
            onClose={() => setPosting(false)}
            onSaved={() => {
              setPosting(false);
              load();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

