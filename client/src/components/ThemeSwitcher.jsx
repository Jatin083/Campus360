import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Palette } from 'lucide-react';
import { THEMES, setTheme, useTheme } from '../lib/theme';
import { sound } from '../lib/sound';
import { EASE, EASE_EXIT, spring } from '../lib/motion';

function Swatches({ ringId }) {
  const theme = useTheme();
  return (
    <div role="radiogroup" aria-label="Colour theme" className="flex items-center gap-1 rounded-full border border-line bg-surface p-1">
      {THEMES.map((t) => {
        const on = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${t.label} theme`}
            title={t.label}
            onClick={() => {
              if (on) return;
              sound.click();
              setTheme(t.id);
            }}
            className="relative grid h-7 w-7 place-items-center rounded-full"
          >
            {on && <motion.span layoutId={ringId} className="absolute inset-0 rounded-full border-2" style={{ borderColor: t.swatch }} transition={spring} />}
            <span className="h-4 w-4 rounded-full transition-transform duration-150 hover:scale-110" style={{ background: t.swatch }} />
          </button>
        );
      })}
    </div>
  );
}

/** One palette icon. It opens a small menu of the three themes, anchored to the icon. */
function ThemeMenu({ className = '' }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = THEMES.find((t) => t.id === theme);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        className="btn-ghost relative h-9 w-9 p-0"
        aria-label={`Colour theme: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Colour theme"
        onClick={() => {
          sound.click();
          setOpen((o) => !o);
        }}
      >
        <Palette size={18} strokeWidth={1.5} />
        <span className="absolute bottom-[7px] right-[7px] h-2 w-2 rounded-full ring-2 ring-body" style={{ background: current.swatch }} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Colour theme"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: EASE } }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.12, ease: EASE_EXIT } }}
            style={{ transformOrigin: 'top right', boxShadow: 'var(--shadow-float)' }}
            className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-[14px] border border-line bg-surface p-1.5"
          >
            <p className="px-2.5 pb-1.5 pt-1 text-xs text-muted">Colour</p>
            {THEMES.map((t) => {
              const on = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={on}
                  onClick={() => {
                    sound.click();
                    setTheme(t.id);
                    setOpen(false);
                  }}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-raised ${on ? 'text-primary' : 'text-secondary'}`}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ background: t.swatch }} />
                  {t.label}
                  {on && <Check size={14} strokeWidth={2} className="ml-auto text-accent" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Colour theme picker. By default a single palette icon with a menu;
 * `withLabel` shows the three swatches inline (Profile page, phone menu).
 */
export default function ThemeSwitcher({ withLabel = false, className = '' }) {
  if (!withLabel) return <ThemeMenu className={className} />;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-[13px] text-secondary">Colour</span>
      <Swatches ringId="theme-ring-inline" />
    </div>
  );
}
