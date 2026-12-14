import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../lib/constants';
import { Alert, Field, Modal, PageHeader, PageLoader, Pagination } from '../../components/ui';

function UserForm({ departments, initial, onSaved, onClose }) {
  const isNew = !initial._id;
  const [form, setForm] = useState({
    name: initial.name || '',
    email: initial.email || '',
    password: '',
    role: initial.role || 'staff',
    department: initial.department?._id || '',
    year: initial.year || '',
    active: initial.active ?? true,
  });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, department: form.department || null, year: form.role === 'student' ? form.year || '' : '' };
      if (!isNew) {
        delete payload.password;
        delete payload.email;
      }
      const res = isNew ? await api.post('/users', payload) : await api.patch(`/users/${initial._id}`, payload);
      onSaved(res.data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert>{error}</Alert>
      <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
      {isNew && (
        <>
          <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
          <Field label="Temporary password" hint="Share it with the user; they can change it from their profile.">
            <input className="input" required minLength={6} value={form.password} onChange={set('password')} />
          </Field>
        </>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Role">
          <select className="input" value={form.role} onChange={set('role')}>
            {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Department" hint={form.role === 'staff' ? 'Required for service staff' : undefined}>
          <select className="input" value={form.department} onChange={set('department')}>
            <option value="">None</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.type})</option>)}
          </select>
        </Field>
      </div>
      {form.role === 'student' && (
        <Field label="Year">
          <select className="input" value={form.year} onChange={set('year')}>
            <option value="">—</option>
            {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </Field>
      )}
      {!isNew && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Account active
        </label>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary">{isNew ? 'Create user' : 'Save'}</button>
      </div>
    </form>
  );
}

export default function Users() {
  const { user: me } = useAuth();
  const [data, setData] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ role: '', q: '', pending: params.get('pending') === 'true' ? 'true' : '', page: 1 });
  const [actionError, setActionError] = useState('');
  const [approving, setApproving] = useState('');

  const approve = async (u) => {
    setApproving(u._id);
    setActionError('');
    try {
      await api.patch(`/users/${u._id}`, { active: true });
      load();
    } catch (err) {
      setActionError(errMsg(err));
    } finally {
      setApproving('');
    }
  };
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && p.set(k, v));
    api.get(`/users?${p}`).then((r) => setData(r.data));
  }, [filters]);
  useEffect(load, [load]);
  useEffect(() => {
    api.get('/departments').then((r) => setDepartments(r.data));
  }, []);

  return (
    <div>
      <PageHeader title="Users" subtitle="Create service staff, change roles and departments, disable accounts" action={<button className="btn-primary" onClick={() => setEditing({})}>Add user</button>} />
      <div className="card mb-4 flex flex-col gap-3 p-3 sm:flex-row">
        <form className="flex-1" onSubmit={(e) => { e.preventDefault(); setFilters({ ...filters, q: q.trim(), page: 1 }); }}>
          <input className="input" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <select className="input sm:w-48" value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}>
          <option value="">All roles</option>
          {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input sm:w-48" value={filters.pending} onChange={(e) => setFilters({ ...filters, pending: e.target.value, page: 1 })}>
          <option value="">All statuses</option>
          <option value="true">Waiting approval</option>
        </select>
      </div>
      <Alert>{actionError}</Alert>

      {!data ? (
        <PageLoader />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b border-line bg-body text-left text-xs text-muted">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3">
                      <p className="text-primary">{u.name}{u._id === me._id && <span className="ml-1 text-xs text-muted">you</span>}</p>
                      <p className="text-[13px] text-secondary">{u.email}</p>
                    </td>
                    <td className="px-5 py-3">{ROLES[u.role]}{u.year ? ` · Y${u.year}` : ''}</td>
                    <td className="px-5 py-3">{u.department?.name || '—'}</td>
                    <td className="px-5 py-3">
                      {u.pendingApproval ? (
                        <span className="tag"><span className="dot" style={{ background: 'var(--c-warning)' }} />Waiting approval</span>
                      ) : (
                        <span className="tag"><span className="dot" style={{ background: u.active ? 'var(--c-success)' : 'var(--c-text-3)' }} />{u.active ? 'Active' : 'Disabled'}</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      {u.pendingApproval && (
                        <button className="btn-primary mr-2 h-8 text-[13px]" disabled={approving === u._id} onClick={() => approve(u)}>
                          {approving === u._id ? 'Approving…' : 'Approve'}
                        </button>
                      )}
                      <button className="btn-ghost h-8 text-[13px]" onClick={() => setEditing(u)}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(p) => setFilters({ ...filters, page: p })} />
        </>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `Edit ${editing.name}` : 'Add user'}>
        {editing && <UserForm departments={departments} initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      </Modal>
    </div>
  );
}
