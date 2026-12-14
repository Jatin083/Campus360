import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Alert, Field, Spinner } from '../components/ui';
import AuthShell from './AuthShell';
import DemoAccounts from '../components/DemoAccounts';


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
    <AuthShell title="Log in to Campus360" subtitle="Use the email you signed up with">
      <form onSubmit={submit} className="space-y-3.5">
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
        <p className="pt-1 text-center text-[13px] text-secondary">
          New to Campus360?{' '}
          <Link to="/register" className="text-primary underline decoration-line-strong underline-offset-4 hover:decoration-primary">
            Create an account
          </Link>
        </p>
      </form>

      <div className="mt-7 border-t border-line pt-5">
        <p className="mb-2.5 text-[13px] text-secondary">Or try the demo as any role</p>
        <DemoAccounts compact />
      </div>
    </AuthShell>
  );
}
