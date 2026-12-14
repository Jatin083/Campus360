import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Palette } from 'lucide-react';
import { BACKGROUNDS, THEMES, setBackground, setTheme, useBackground, useTheme } from '../lib/theme';
import { sound } from '../lib/sound';
import { EASE, EASE_EXIT, spring } from '../lib/motion';

/** One row of round swatches; the chosen one wears a ring that slides between them. */
function SwatchRow({ label, items, value, onPick, ringId, ground = false }) {
  const current = items.find((t) => t.id === value);
  return (
    <div>
      <p className="flex items-baseline justify-between px-1 pb-2 text-xs text-muted">
        {label}
        <span className="text-secondary">{current?.label}</span>
      </p>
      <div role="radiogroup" aria-label={label} className="flex items-center gap-1.5">
        {items.map((t) => {
          const on = value === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${t.label} ${label.toLowerCase()}`}
              title={t.label}
              onClick={() => {
                if (on) return;
                sound.click();
                onPick(t.id);
              }}
              className="relative grid h-9 w-9 place-items-center rounded-full"
            >
              {on && <motion.span layoutId={ringId} className="absolute inset-0 rounded-full border-2 border-accent" transition={spring} />}
              <span
                className="h-6 w-6 rounded-full transition-transform duration-150 hover:scale-110"
                style={{ background: t.swatch, boxShadow: ground ? 'inset 0 0 0 1px rgb(0 0 0 / 0.14)' : undefined }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Pickers({ id }) {
  const theme = useTheme();
  const bg = useBackground();
  return (
    <div className="space-y-4">
      <SwatchRow label="Background" items={BACKGROUNDS} value={bg} onPick={setBackground} ringId={`${id}-bg`} ground />
      <SwatchRow label="Accent" items={THEMES} value={theme} onPick={setTheme} ringId={`${id}-accent`} />
    </div>
  );
}

/** One palette icon. It opens a small panel with the background and accent rows. */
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
        aria-label="Colours"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Colours"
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
            role="dialog"
            aria-label="Colours"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: EASE } }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.12, ease: EASE_EXIT } }}
            style={{ transformOrigin: 'top right', boxShadow: 'var(--shadow-float)' }}
            className="absolute right-0 z-50 mt-2 w-[236px] rounded-[16px] border border-line bg-surface p-3"
          >
            <Pickers id="menu" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Colour picker. By default a single palette icon with a panel;
 * `withLabel` shows both rows inline (Profile page, phone menu).
 */
export default function ThemeSwitcher({ withLabel = false, className = '' }) {
  if (!withLabel) return <ThemeMenu className={className} />;
  return (
    <div className={`w-full max-w-[236px] ${className}`}>
      <Pickers id="inline" />
    </div>
  );
}
