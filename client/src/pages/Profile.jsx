import { useState } from 'react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../lib/constants';
import { Alert, Field, PageHeader } from '../components/ui';
import ThemeSwitcher from '../components/ThemeSwitcher';

function Row({ title, hint, children }) {
  return (
    <section className="grid gap-6 border-t border-line py-8 md:grid-cols-[240px_1fr]">
      <div>
        <h2 className="text-[15px]">{title}</h2>
        {hint && <p className="mt-1 text-[13px] text-secondary">{hint}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({});

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/auth/me', form);
      setUser(res.data.user);
      setMsg({ profile: ['ok', 'Saved'] });
    } catch (err) {
      setMsg({ profile: ['error', errMsg(err)] });
    }
  };

  const savePw = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setMsg({ pw: ['ok', 'Password updated'] });
    } catch (err) {
      setMsg({ pw: ['error', errMsg(err)] });
    }
  };

  return (
    <div className="mx-auto max-w-[880px]">
      <PageHeader
        title={user.name}
        subtitle={`${ROLES[user.role]}${user.department ? ` · ${user.department.name}` : ''}${user.year ? ` · Year ${user.year}` : ''}`}
      />
      <Row title="Details" hint="How you appear to staff and admins">
        <form onSubmit={saveProfile} className="max-w-md space-y-4">
          {msg.profile && <Alert kind={msg.profile[0]}>{msg.profile[1]}</Alert>}
          <Field label="Email" hint="Ask the admin to change it">
            <input className="input" value={user.email} disabled />
          </Field>
          <Field label="Name">
            <input className="input" required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className="input" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <button className="btn-primary">Save</button>
        </form>
      </Row>
      <Row title="Colour" hint="Saved on this device">
        <ThemeSwitcher withLabel />
      </Row>
      <Row title="Password" hint="At least 6 characters">
        <form onSubmit={savePw} className="max-w-md space-y-4">
          {msg.pw && <Alert kind={msg.pw[0]}>{msg.pw[1]}</Alert>}
          <Field label="Current password">
            <input className="input" type="password" required autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </Field>
          <Field label="New password">
            <input className="input" type="password" required minLength={6} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          </Field>
          <button className="btn-primary">Update password</button>
        </form>
      </Row>
    </div>
  );
}
