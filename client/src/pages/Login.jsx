import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Alert, Field, Spinner } from '../components/ui';
import AuthShell from './AuthShell';

// Seeded demo accounts (see server/src/seed.js). Shown only in development.
const DEMO = [
  ['Student', 'Jatin', 'student@campus360.edu'],
  ['Faculty', 'Shweta Prakash', 'faculty@campus360.edu'],
  ['Service team', 'Ravi Kumar', 'maintenance@campus360.edu'],
  ['Admin', 'Priya Admin', 'admin@campus360.edu'],
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Log in to Campus360" subtitle="Use your college email">
      <form onSubmit={submit} className="space-y-4">
        <Alert>{error}</Alert>
        <Field label="Email">
          <input className="input h-10" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password">
          <input className="input h-10" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button className="btn-primary btn-lg w-full" disabled={busy}>
          {busy ? <Spinner className="border-white/30 border-t-white" /> : 'Log in'}
        </button>
        <p className="pt-2 text-center text-[13px] text-secondary">
          New to Campus360?{' '}
          <Link to="/register" className="text-primary underline decoration-line-strong underline-offset-4 hover:decoration-primary">
            Create an account
          </Link>
        </p>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-10">
          <p className="mb-2 text-xs text-muted">Demo accounts, development only</p>
          <div className="card divide-y divide-line overflow-hidden">
            {DEMO.map(([role, name, email]) => (
              <button
                key={email}
                type="button"
                className="group flex h-11 w-full items-center gap-3 px-4 text-left transition-colors hover:bg-raised"
                onClick={() => setForm({ email, password: 'password123' })}
              >
                <span className="w-24 shrink-0 text-[13px] text-secondary">{role}</span>
                <span className="flex-1 truncate text-sm text-primary">{name}</span>
                <ArrowRight size={14} strokeWidth={1.5} className="text-muted transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  );
}
