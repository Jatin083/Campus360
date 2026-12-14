import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../lib/api';
import { Alert, Field, Segmented, Spinner } from '../components/ui';
import AuthShell from './AuthShell';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '', year: '1', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');

  useEffect(() => {
    api
      .get('/departments?type=academic')
      .then((r) => setDepartments(Array.isArray(r.data) ? r.data : []))
      .catch(() => setDepartments([]));
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = { ...form };
      if (payload.role !== 'student') delete payload.year;
      const result = await register(payload);
      if (result?.pending) {
        setError('');
        setDone(result.msg);
        return;
      }
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell wide title="Create your account" subtitle="For students and faculty. The admin adds service team accounts">
      <form onSubmit={submit} className="space-y-3.5">
        <Alert>{error}</Alert>
        <Alert kind="ok">{done}</Alert>
        <Segmented id="role" value={form.role} onChange={(role) => setForm({ ...form, role })} options={[['student', 'Student'], ['faculty', 'Faculty']]} />
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Full name">
            <input className="input h-10" required autoComplete="name" value={form.name} onChange={set('name')} />
          </Field>
          <Field label="College email">
            <input className="input h-10" type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
          </Field>
        </div>
        <Field label="Password" hint="At least 6 characters">
          <input className="input h-10" type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} />
        </Field>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Department">
            <select className="input h-10" value={form.department} onChange={set('department')}>
              <option value="">Select</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
          {form.role === 'student' ? (
            <Field label="Year of study">
              <select className="input h-10" value={form.year} onChange={set('year')}>
                {[1, 2, 3, 4, 5].map((y) => (
                  <option key={y} value={y}>
                    Year {y}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <Field label="Phone, optional">
              <input className="input h-10" autoComplete="tel" value={form.phone} onChange={set('phone')} />
            </Field>
          )}
        </div>
        <button className="btn-primary btn-lg w-full" disabled={busy}>
          {busy ? <Spinner className="border-white/30 border-t-white" /> : 'Create account'}
        </button>
        <p className="pt-1 text-center text-[13px] text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="text-primary underline decoration-line-strong underline-offset-4 hover:decoration-primary">
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
