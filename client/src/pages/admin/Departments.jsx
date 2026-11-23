import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../../lib/api';
import { CATEGORIES } from '../../lib/constants';
import { Alert, Field, Modal, PageHeader, PageLoader } from '../../components/ui';

function DeptForm({ initial, onSaved, onClose }) {
  const [form, setForm] = useState({ name: initial.name || '', type: initial.type || 'service', head: initial.head?._id || '', categories: initial.categories || [] });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!initial._id) return;
    api.get(`/users?department=${initial._id}`).then((r) => setUsers(r.data.items));
  }, [initial._id]);

  const toggleCat = (c) => setForm({ ...form, categories: form.categories.includes(c) ? form.categories.filter((x) => x !== c) : [...form.categories, c] });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, categories: form.type === 'service' ? form.categories : [] };
      const res = initial._id ? await api.patch(`/departments/${initial._id}`, payload) : await api.post('/departments', payload);
      onSaved(res.data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert>{error}</Alert>
      <Field label="Name"><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
      <Field label="Type">
        <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="service">Service (handles requests)</option>
          <option value="academic">Academic (students & faculty)</option>
        </select>
      </Field>
      {initial._id && (
        <Field label="Head of department" hint="Receives escalation emails for overdue high-priority requests.">
          <select className="input" value={form.head} onChange={(e) => setForm({ ...form, head: e.target.value })}>
            <option value="">None</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
        </Field>
      )}
      {form.type === 'service' && (
        <div>
          <span className="label">Auto-route these request categories here</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <button type="button" key={k} onClick={() => toggleCat(k)} className="chip" aria-pressed={form.categories.includes(k)}>
                {v}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary">Save</button>
      </div>
    </form>
  );
}

export default function Departments() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => api.get('/departments').then((r) => setList(r.data)), []);
  useEffect(() => { load(); }, [load]);

  const remove = async (d) => {
    if (!window.confirm(`Delete the department "${d.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/departments/${d._id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <PageHeader title="Departments" subtitle="Service departments get requests. Each category routes to exactly one" action={<button className="btn-primary" onClick={() => setEditing({})}>Add department</button>} />
      <div className="mb-4"><Alert>{error}</Alert></div>
      {!list ? (
        <PageLoader />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => (
            <div key={d._id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted">{d.type === 'service' ? 'Service' : 'Academic'}</p>
                  <h3 className="mt-1 text-[17px]">{d.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button className="btn-ghost h-7 px-2 text-xs" onClick={() => setEditing(d)}>Edit</button>
                  <button className="btn-ghost h-7 px-2 text-xs" onClick={() => remove(d)}>Delete</button>
                </div>
              </div>
              <p className="mt-1 text-[13px] text-secondary">Head: {d.head?.name || 'not set'}</p>
              {d.categories?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  <p className="text-[13px] text-secondary">Routes {d.categories.map((c) => CATEGORIES[c].toLowerCase()).join(', ')}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `Edit ${editing.name}` : 'Add department'}>
        {editing && <DeptForm initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      </Modal>
    </div>
  );
}
