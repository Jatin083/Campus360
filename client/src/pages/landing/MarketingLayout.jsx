import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import Logo from '../../components/Logo';
import ThemeSwitcher from '../../components/ThemeSwitcher';
import GitHubLink from '../../components/GitHubLink';
import { useCurtain } from '../../components/Curtain';
import { EASE, spring, useLenis, useReducedMotion, scrollToTop } from '../../lib/motion';
import { withSound } from '../../lib/sound';
import { SoundToggle } from './sections';

export const PAGES = [
  ['/features', 'Features'],
  ['/how-it-works', 'How it works'],
  ['/roles', 'Roles'],
];

function Nav() {
  const go = useCurtain();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled ? 'border-b border-line bg-body/80 backdrop-blur-xl backdrop-saturate-150' : 'border-b border-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5 sm:px-8">
        <Logo draw />
        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Pages">
          {PAGES.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `relative px-3 py-2 text-sm transition-colors ${isActive ? 'text-primary' : 'text-secondary hover:text-primary'}`} {...withSound}>
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && <motion.span layoutId="nav-page" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent" transition={spring} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <GitHubLink className="hidden sm:inline-flex" />
          <ThemeSwitcher className="hidden sm:block" />
          <SoundToggle />
          <button className="link-draw hidden px-2 text-sm text-primary sm:inline" onClick={() => go('/login')} {...withSound}>
            Log in
          </button>
          <button className="btn-primary hidden sm:inline-flex" onClick={() => go('/register')} {...withSound}>
            Create an account
          </button>
          <button className="btn-ghost h-9 w-9 p-0 md:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-body px-5 pb-8 pt-4 md:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <div className="flex h-12 items-center justify-between">
              <Logo />
              <button className="btn-ghost h-9 w-9 p-0" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <nav className="mt-8 flex flex-col" aria-label="Pages">
              {[['/', 'Home'], ...PAGES].map(([to, label], i) => (
                <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.05 + i * 0.05, duration: 0.35, ease: EASE } }}>
                  <NavLink to={to} end className={({ isActive }) => `font-display block border-b border-line py-4 text-[32px] ${isActive ? 'text-accent' : 'text-primary'}`}>
                    {label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <div className="mt-8 flex items-center justify-between">
              <ThemeSwitcher withLabel />
              <GitHubLink withLabel className="text-sm" />
            </div>
            <div className="mt-auto grid gap-2">
              <button className="btn-primary btn-lg" onClick={() => go('/register')}>
                Create an account
              </button>
              <button className="btn-secondary btn-lg" onClick={() => go('/login')}>
                Log in
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  const go = useCurtain();
  return (
    <footer className="overflow-hidden border-t border-line pt-16">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-[320px] text-[14px] leading-[22px] text-secondary">The service desk for SGT University, Gurugram. An MCA project by Jatin.</p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <ThemeSwitcher withLabel />
            <GitHubLink withLabel className="text-sm" />
          </div>
        </div>
        <div>
          <p className="text-xs text-muted">Product</p>
          <ul className="mt-3 space-y-2 text-sm">
            {[['/', 'Home'], ...PAGES].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="link-draw text-secondary hover:text-primary">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs text-muted">Account</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <button className="link-draw text-secondary hover:text-primary" onClick={() => go('/login')}>
                Log in
              </button>
            </li>
            <li>
              <button className="link-draw text-secondary hover:text-primary" onClick={() => go('/register')}>
                Create an account
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="mono mx-auto mt-14 flex max-w-[1240px] justify-between px-5 text-xs text-muted sm:px-8">
        <span>MCA · SGT University</span>
        <span>2026</span>
      </div>
      {/* Fade-out wordmark */}
      <p aria-hidden="true" className="fade-wordmark font-display pointer-events-none mt-6 select-none text-center text-[clamp(96px,22vw,340px)] leading-[0.8] text-pine">
        Campus360
      </p>
    </footer>
  );
}

/** Shell for the public pages: one nav, one footer, a short fade between pages. */
export default function MarketingLayout({ children }) {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  useLenis();
  useEffect(() => scrollToTop(), [pathname]);

  return (
    <div className="min-h-screen bg-body">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Nav />
      <motion.main
        id="main"
        key={pathname}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {children ?? <Outlet />}
      </motion.main>
      <Footer />
    </div>
  );
}

/** A page heading in the same voice on every public page. */
export function PageIntro({ eyebrow, title, lead, children }) {
  return (
    <section className="grain relative overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-[10%] -top-[30%] h-[60vh] w-[50vw] rounded-full bg-lawn opacity-25 blur-[120px]" />
        <div className="absolute right-[20%] top-[10%] h-[30vh] w-[26vw] rounded-full bg-sun opacity-20 blur-[110px]" />
      </div>
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8">
        <p className="mono mb-5 text-xs text-muted">{eyebrow}</p>
        <h1 className="font-display max-w-[900px] text-[clamp(44px,6vw,80px)] leading-[1.0] text-primary">{title}</h1>
        {lead && <p className="mt-6 max-w-[600px] text-[17px] leading-[28px] text-secondary">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
