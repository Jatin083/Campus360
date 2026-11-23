import { Suspense, useEffect, useRef, useState } from 'react';
import { PageLoader } from './ui';
import ThemeSwitcher from './ThemeSwitcher';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Building2,
  CalendarDays,
  ChartLine,
  DoorOpen,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  SearchCheck,
  UserRound,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { ROLES, timeAgo } from '../lib/constants';
import { EASE, EASE_EXIT, spring, useLenis, scrollToTop, useReducedMotion } from '../lib/motion';

const NAV = [
  {
    label: 'Workspace',
    items: [
      { to: '/', label: 'Overview', icon: LayoutGrid, roles: ['student', 'faculty', 'staff', 'admin'], end: true },
      { to: '/requests', label: 'Requests', icon: Wrench, roles: ['student', 'faculty', 'staff', 'admin'] },
      { to: '/bookings', label: 'Bookings', icon: CalendarDays, roles: ['student', 'faculty', 'admin'] },
      { to: '/notices', label: 'Notices', icon: Megaphone, roles: ['student', 'faculty', 'staff', 'admin'] },
      { to: '/lost-found', label: 'Lost and found', icon: SearchCheck, roles: ['student', 'faculty', 'staff', 'admin'] },
    ],
  },
  {
    label: 'Admin',
    items: [
      { to: '/analytics', label: 'Analytics', icon: ChartLine, roles: ['admin'] },
      { to: '/admin/users', label: 'Users', icon: Users, roles: ['admin'] },
      { to: '/admin/departments', label: 'Departments', icon: Building2, roles: ['admin'] },
      { to: '/admin/facilities', label: 'Facilities', icon: DoorOpen, roles: ['admin'] },
    ],
  },
];

export { default as Logo } from './Logo';
import Logo from './Logo';

function Sidebar({ user, onNavigate, idPrefix }) {
  return (
    <nav className="flex h-full flex-col px-3 pb-4 pt-5" aria-label="Main">
      <div className="flex h-8 items-center px-2">
        <Logo />
      </div>

      {NAV.map((group) => {
        const items = group.items.filter((n) => n.roles.includes(user.role));
        if (!items.length) return null;
        return (
          <div key={group.label} className="mt-6">
            <p className="mb-2 px-2 text-xs text-muted">{group.label}</p>
            <ul className="space-y-0.5">
              {items.map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    end={n.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `relative flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm transition-colors duration-150 ${
                        isActive ? 'text-primary' : 'text-secondary hover:bg-raised hover:text-primary'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId={`nav-active-${idPrefix}`}
                            className="absolute inset-0 rounded-lg border border-line bg-surface"
                            style={{ boxShadow: 'var(--shadow-sm)' }}
                            transition={spring}
                          />
                        )}
                        <n.icon size={16} strokeWidth={1.5} className="relative shrink-0" />
                        <span className="relative">{n.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      <Link to="/profile" onClick={onNavigate} className="mt-auto flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-raised">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-raised text-[13px] text-secondary">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm text-primary">{user.name}</span>
          <span className="block truncate text-xs text-muted">
            {ROLES[user.role]}
            {user.department ? ` · ${user.department.name}` : ''}
          </span>
        </span>
      </Link>
    </nav>
  );
}

function NotificationBell() {
  const { items, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        className="btn-ghost relative h-9 w-9 p-0"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell size={18} strokeWidth={1.5} />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={spring}
              className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-body"
            />
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: EASE } }}
            exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.14, ease: EASE_EXIT } }}
            style={{ transformOrigin: 'top right', boxShadow: 'var(--shadow-float)' }}
            className="absolute right-0 z-40 mt-2 w-[min(92vw,360px)] overflow-hidden rounded-[14px] border border-line bg-surface"
          >
            <div className="flex h-12 items-center justify-between border-b border-line px-4">
              <p className="text-sm font-medium">Notifications</p>
              {unread > 0 && (
                <button className="text-[13px] text-secondary hover:text-primary" onClick={markAllRead}>
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto" data-lenis-prevent>
              {items.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No notifications yet</p>}
              {items.map((n) => (
                <button
                  key={n._id}
                  className="flex w-full gap-3 border-b border-line px-4 py-3 text-left transition-colors last:border-0 hover:bg-raised"
                  onClick={() => {
                    if (!n.read) markRead(n._id);
                    setOpen(false);
                    if (n.link) navigate(n.link);
                  }}
                >
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-accent'}`} />
                  <span className="min-w-0">
                    <span className="block text-sm text-primary">{n.title}</span>
                    <span className="line-clamp-2 block text-[13px] text-secondary">{n.message}</span>
                    <span className="mono mt-1 block text-[11px] text-muted">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              ))}
            </div>
            <Link to="/notifications" onClick={() => setOpen(false)} className="block h-11 border-t border-line text-center text-[13px] leading-[44px] text-secondary hover:bg-raised hover:text-primary">
              View all
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Toasts() {
  const { toasts } = useNotifications();
  const navigate = useNavigate();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: spring }}
            exit={{ opacity: 0, y: 16, transition: { duration: 0.16, ease: EASE_EXIT } }}
            onClick={() => t.link && navigate(t.link)}
            className="pointer-events-auto rounded-[14px] border border-line bg-surface p-4 text-left"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <p className="text-sm font-medium text-primary">{t.title}</p>
            <p className="mt-0.5 text-[13px] text-secondary">{t.message}</p>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const reduced = useReducedMotion();
  useLenis();

  useEffect(() => {
    setMobileOpen(false);
    scrollToTop();
  }, [location.pathname]);

  return (
    <div className="min-h-screen lg:pl-[248px]">
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] border-r border-line bg-body lg:block">
        <Sidebar user={user} idPrefix="desk" />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-body"
              initial={reduced ? { opacity: 0 } : { x: -280 }}
              animate={reduced ? { opacity: 1 } : { x: 0, transition: { type: 'spring', bounce: 0, duration: 0.35 } }}
              exit={reduced ? { opacity: 0 } : { x: -280, transition: { duration: 0.2, ease: EASE_EXIT } }}
            >
              <button className="btn-ghost absolute right-3 top-5 h-8 w-8 p-0" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={16} strokeWidth={1.5} />
              </button>
              <Sidebar user={user} onNavigate={() => setMobileOpen(false)} idPrefix="mobile" />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-body/80 px-4 backdrop-blur-xl backdrop-saturate-150 sm:px-8">
        <button className="btn-ghost h-9 w-9 p-0 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-expanded={mobileOpen}>
          <Menu size={18} strokeWidth={1.5} />
        </button>
        <Logo className="lg:hidden" />
        <div className="ml-auto flex items-center gap-1">
          <ThemeSwitcher className="hidden sm:block" />
          <NotificationBell />
          <Link to="/profile" className="btn-ghost h-9 w-9 p-0" aria-label="Profile">
            <UserRound size={18} strokeWidth={1.5} />
          </Link>
          <button className="btn-ghost h-9 w-9 p-0" onClick={() => { logout(); navigate('/'); }} aria-label="Log out">
            <LogOut size={18} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-8 lg:pt-10">
        <motion.div
          key={location.pathname}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.41, ease: EASE }}
        >
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>
      <Toasts />
    </div>
  );
}
