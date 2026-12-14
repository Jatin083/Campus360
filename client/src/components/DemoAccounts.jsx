import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Spinner } from './ui';

// Seeded demo accounts (server/src/seed.js). They exist whenever the demo data is loaded.
export const DEMO_PASSWORD = 'password123';
export const DEMO = [
  { role: 'Student', name: 'Jatin', email: 'student@campus360.edu', tries: 'Raise a request, book a court' },
  { role: 'Faculty', name: 'Faculty Demo', email: 'faculty@campus360.edu', tries: 'Book a lab, post a notice' },
  { role: 'Service team', name: 'Ravi Kumar', email: 'maintenance@campus360.edu', tries: 'Start and resolve work' },
  { role: 'Admin', name: 'Priya Admin', email: 'admin@campus360.edu', tries: 'Assign requests, read analytics' },
];

/** One-click demo login: each row signs straight in as that role. */
export default function DemoAccounts({ compact = false }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const enter = async (email) => {
    setBusy(email);
    setError('');
    try {
      await login(email, DEMO_PASSWORD);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
      setBusy('');
    }
  };

  return (
    <div>
      {compact ? (
        <ul className="grid grid-cols-2 gap-2">
          {DEMO.map((d) => (
            <li key={d.email}>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => enter(d.email)}
                className="group flex min-h-11 w-full items-center gap-2 rounded-[10px] border border-line bg-surface px-3 py-2 text-left transition-colors hover:border-line-strong hover:bg-raised disabled:opacity-60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] leading-4 text-muted">{d.role}</span>
                  <span className="block truncate text-[13px] leading-5 text-primary">{d.name}</span>
                </span>
                {busy === d.email ? (
                  <Spinner />
                ) : (
                  <ArrowRight size={14} strokeWidth={1.5} className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5" />
                )}
              </button>
            </li>
          ))}
        </ul>
      ) : (
      <ul className="card divide-y divide-line overflow-hidden">
        {DEMO.map((d) => (
          <li key={d.email}>
            <button
              type="button"
              disabled={!!busy}
              onClick={() => enter(d.email)}
              className="group flex min-h-12 w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-raised disabled:opacity-60"
            >
              <span className="w-24 shrink-0 text-[13px] text-secondary">{d.role}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-primary">{d.name}</span>
                {!compact && <span className="block truncate text-[13px] text-muted">{d.tries}</span>}
              </span>
              {busy === d.email ? (
                <Spinner />
              ) : (
                <ArrowRight size={16} strokeWidth={1.5} className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5" />
              )}
            </button>
          </li>
        ))}
      </ul>
      )}
      <p className="mono mt-2 text-xs text-muted">Password for every demo account: {DEMO_PASSWORD}</p>
      {error && <p className="mt-2 text-[13px] text-danger">{error}</p>}
    </div>
  );
}
