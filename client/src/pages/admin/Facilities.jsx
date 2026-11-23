import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../../lib/api';
import { FACILITY_TYPES } from '../../lib/constants';
import { Alert, Field, Modal, PageHeader, PageLoader } from '../../components/ui';

function FacilityForm({ initial, onSaved, onClose }) {
  const [form, setForm] = useState({
    name: initial.name || '',
    type: initial.type || 'lab',
    capacity: initial.capacity || 30,
    location: initial.location || '',
    description: initial.description || '',
    openTime: initial.openTime || '08:00',
    closeTime: initial.closeTime || '20:00',
    active: initial.active ?? true,
  });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = initial._id ? await api.patch(`/facilities/${initial._id}`, form) : await api.post('/facilities', form);
      onSaved(res.data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert>{error}</Alert>
      <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Type">
          <select className="input" value={form.type} onChange={set('type')}>
            {Object.entries(FACILITY_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Capacity"><input className="input" type="number" min={1} required value={form.capacity} onChange={set('capacity')} /></Field>
      </div>
      <Field label="Location"><input className="input" required value={form.location} onChange={set('location')} /></Field>
      <Field label="Description"><input className="input" value={form.description} onChange={set('description')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Opens"><input className="input" type="time" value={form.openTime} onChange={set('openTime')} /></Field>
        <Field label="Closes"><input className="input" type="time" value={form.closeTime} onChange={set('closeTime')} /></Field>
      </div>
      {initial._id && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Available for booking
        </label>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary">Save</button>
      </div>
    </form>
  );
}

export default function Facilities() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => api.get('/facilities?all=true').then((r) => setList(r.data)), []);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <PageHeader title="Facilities" subtitle="Labs, halls and courts that students and faculty can book" action={<button className="btn-primary" onClick={() => setEditing({})}>Add facility</button>} />
      {!list ? (
        <PageLoader />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-body text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-3">Facility</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Capacity</th>
                <th className="px-5 py-3">Hours</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((f) => (
                <tr key={f._id}>
                  <td className="px-5 py-3"><p className="text-primary">{f.name}</p><p className="text-[13px] text-secondary">{f.location}</p></td>
                  <td className="px-5 py-3">{FACILITY_TYPES[f.type]}</td>
                  <td className="px-5 py-3">{f.capacity}</td>
                  <td className="px-5 py-3">{f.openTime}–{f.closeTime}</td>
                  <td className="px-5 py-3"><span className="tag"><span className="dot" style={{ background: f.active ? 'var(--c-success)' : 'var(--c-text-3)' }} />{f.active ? 'Bookable' : 'Off'}</span></td>
                  <td className="px-5 py-3 text-right"><button className="btn-ghost h-8 text-[13px]" onClick={() => setEditing(f)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `Edit ${editing.name}` : 'Add facility'}>
        {editing && <FacilityForm initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      </Modal>
    </div>
  );
}
