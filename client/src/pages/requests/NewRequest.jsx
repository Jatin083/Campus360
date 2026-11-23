import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BedDouble, Droplets, Hammer, ImagePlus, Plug, Utensils, Wifi, MoreHorizontal, X } from 'lucide-react';
import api, { errMsg } from '../../lib/api';
import { CATEGORIES, SLA_TEXT } from '../../lib/constants';
import { spring } from '../../lib/motion';
import { Alert, Field, PageHeader, Spinner } from '../../components/ui';

const CAT_ICON = { hostel: BedDouble, it: Wifi, electrical: Plug, plumbing: Droplets, maintenance: Hammer, mess: Utensils, other: MoreHorizontal };
const PRIORITY_COPY = {
  low: 'Can wait a few days',
  medium: 'Needs fixing this week',
  high: 'Unsafe or blocks work',
};

export default function NewRequest() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'medium', location: '' });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    const tooBig = picked.find((f) => f.size > 5 * 1024 * 1024);
    if (tooBig) {
      setError(`${tooBig.name} is over 5 MB`);
      return;
    }
    setError('');
    setFiles((prev) => [...prev, ...picked].slice(0, 3));
    e.target.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});
    setBusy(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      files.forEach((f) => body.append('images', f));
      const res = await api.post('/requests', body);
      navigate(`/requests/${res.data._id}`);
    } catch (err) {
      const list = err.response?.data?.errors;
      if (list) setErrors(Object.fromEntries(list.map((x) => [x.field, x.msg])));
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[720px]">
      <PageHeader title="Raise a request" subtitle="It goes to the right department with a deadline set by its priority" />
      <form onSubmit={submit} className="space-y-8">
        <Alert>{error}</Alert>

        <fieldset>
          <legend className="label">What needs fixing</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Object.entries(CATEGORIES).map(([k, v]) => {
              const Icon = CAT_ICON[k];
              const on = form.category === k;
              return (
                <motion.button
                  type="button"
                  key={k}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setForm({ ...form, category: k })}
                  aria-pressed={on}
                  className={`relative flex h-11 items-center gap-2.5 rounded-[10px] border px-3 text-left text-sm transition-colors duration-150 ${
                    on ? 'border-primary bg-surface text-primary' : 'border-line bg-surface text-secondary hover:border-line-strong hover:text-primary'
                  }`}
                >
                  <Icon size={16} strokeWidth={1.5} />
                  {v}
                </motion.button>
              );
            })}
          </div>
          {errors.category && <p className="mt-1.5 text-xs text-danger">{errors.category}</p>}
        </fieldset>

        <div className="card space-y-5 p-6">
          <Field label="Title" error={errors.title}>
            <input className="input" maxLength={120} required placeholder="Fan not working in Room 214" value={form.title} onChange={set('title')} />
          </Field>
          <Field label="Location" error={errors.location}>
            <input className="input" required placeholder="Block, floor and room" value={form.location} onChange={set('location')} />
          </Field>
          <Field label="Details" error={errors.description}>
            <textarea className="input min-h-28" required maxLength={2000} placeholder="What is wrong and since when" value={form.description} onChange={set('description')} />
          </Field>
        </div>

        <fieldset>
          <legend className="label">Priority</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {['low', 'medium', 'high'].map((k) => {
              const on = form.priority === k;
              return (
                <button
                  type="button"
                  key={k}
                  onClick={() => setForm({ ...form, priority: k })}
                  aria-pressed={on}
                  className={`relative rounded-[10px] border p-4 text-left transition-colors duration-150 ${on ? 'border-primary bg-surface' : 'border-line bg-surface hover:border-line-strong'}`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-sm text-primary capitalize">{k}</span>
                    <span className="mono text-xs text-muted">{SLA_TEXT[k]}</span>
                  </span>
                  <span className="mt-1 block text-[13px] text-secondary">{PRIORITY_COPY[k]}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Photos, up to 3 at 5 MB each</legend>
          <div className="flex flex-wrap gap-3">
            <AnimatePresence>
              {previews.map((src, i) => (
                <motion.div
                  key={src}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1, transition: spring }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="relative h-24 w-24 overflow-hidden rounded-[10px] border border-line"
                >
                  <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-md bg-black/60 text-white"
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    aria-label="Remove photo"
                  >
                    <X size={12} strokeWidth={2} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {files.length < 3 && (
              <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-[10px] border border-dashed border-line-strong text-muted transition-colors hover:border-primary hover:text-primary">
                <span className="text-center text-xs">
                  <ImagePlus size={18} strokeWidth={1.5} className="mx-auto mb-1.5" />
                  Add photo
                </span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="sr-only" onChange={pickFiles} />
              </label>
            )}
          </div>
        </fieldset>

        <div className="flex justify-end gap-2 border-t border-line pt-6">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button className="btn-primary" disabled={busy || !form.category}>
            {busy ? <Spinner className="border-white/30 border-t-white" /> : 'Submit request'}
          </button>
        </div>
      </form>
    </div>
  );
}
