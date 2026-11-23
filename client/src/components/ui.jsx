import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, animate, useMotionValue, useTransform } from 'motion/react';
import { X, Star } from 'lucide-react';
import { CATEGORIES, PRIORITIES, PRIORITY_TONE, STATUSES, STATUS_TONE } from '../lib/constants';
import { EASE, EASE_EXIT, spring, useReducedMotion } from '../lib/motion';

export function Spinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-[1.5px] border-line-strong border-t-primary ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function PageLoader() {
  return (
    <div className="space-y-3" aria-busy="true">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80" />
      <div className="grid gap-3 pt-4 md:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`rounded-[10px] bg-raised ${className}`} />;
}

export function PageHeader({ title, meta, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-[1.15] tracking-[-0.01em]">
          {title}
          {meta && <span className="text-muted"> {meta}</span>}
        </h1>
        {subtitle && <p className="mt-2 max-w-xl text-sm text-secondary">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 gap-2">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className="tag">
      <span className="dot" style={{ background: STATUS_TONE[status] }} />
      {STATUSES[status]}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className="tag" style={priority === 'high' ? { color: PRIORITY_TONE.high } : undefined}>
      {PRIORITIES[priority]} priority
    </span>
  );
}

export function CategoryBadge({ category }) {
  return <span className="tag">{CATEGORIES[category]}</span>;
}

export function Alert({ kind = 'error', children }) {
  if (!children) return null;
  const tone = kind === 'error' ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success';
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE }}
      className={`rounded-[10px] px-3 py-2.5 text-[13px] ${tone}`}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      {children}
    </motion.div>
  );
}

export function Empty({ title, hint, action, icon: Icon }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 grid h-10 w-10 place-items-center rounded-[10px] bg-raised text-muted">
          <Icon size={18} strokeWidth={1.5} />
        </div>
      )}
      <p className="text-[15px] font-medium text-primary">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-secondary">{hint}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-between">
      <span className="mono text-xs text-muted">
        Page {page} of {pages}
      </span>
      <div className="flex gap-2">
        <button className="btn-secondary h-8" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </button>
        <button className="btn-secondary h-8" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

/**
 * Sheet on phones, dialog on desktop. Enters and leaves along the same path,
 * the backdrop dims to focus, and Escape or a backdrop press closes it.
 */
export function Modal({ open, onClose, title, children, wide = false }) {
  const reduced = useReducedMotion();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => panelRef.current?.querySelector('input,select,textarea,button')?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_EXIT } }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <div className="absolute inset-0 bg-black/30" onMouseDown={onClose} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-lenis-prevent
            className={`relative max-h-[90vh] w-full overflow-y-auto rounded-t-[18px] border border-line bg-surface p-6 sm:rounded-[18px] ${
              wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'
            }`}
            style={{ boxShadow: 'var(--shadow-float)' }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: spring }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.16, ease: EASE_EXIT } }}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-lg">{title}</h2>
              <button className="btn-ghost h-8 w-8 p-0" onClick={onClose} aria-label="Close">
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Stars({ value = 0, onChange, size = 20 }) {
  return (
    <div className="flex gap-1" role={onChange ? 'radiogroup' : 'img'} aria-label={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <motion.button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          whileTap={onChange ? { scale: 0.85 } : undefined}
          className={onChange ? 'cursor-pointer' : 'cursor-default'}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          role={onChange ? 'radio' : undefined}
          aria-checked={onChange ? n === value : undefined}
        >
          <Star
            size={size}
            strokeWidth={1.5}
            style={{ color: n <= value ? 'var(--c-star)' : 'var(--c-line-strong)', fill: n <= value ? 'var(--c-star)' : 'transparent' }}
          />
        </motion.button>
      ))}
    </div>
  );
}

/** A number that tweens to its new value. */
export function CountUp({ value, decimals = 0, suffix = '' }) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `${v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`);
  useEffect(() => {
    if (value == null) return undefined;
    if (reduced) {
      mv.set(value);
      return undefined;
    }
    const controls = animate(mv, value, { duration: 0.7, ease: EASE });
    return () => controls.stop();
  }, [value, reduced, mv]);
  if (value == null) return <span>—</span>;
  return <motion.span>{text}</motion.span>;
}

/** Stat card: a label, a figure and one line of context. Numbers only. */
export function StatCard({ label, value, decimals, suffix, hint, tone }) {
  return (
    <div className="card flex flex-col justify-between p-5">
      <p className="text-[13px] text-secondary">{label}</p>
      <p className="num mt-3 text-[30px] leading-none tracking-[-0.01em]" style={tone ? { color: tone } : undefined}>
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </p>
      {hint && <p className="mono mt-3 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1.5 block text-xs text-danger">{error}</span>}
    </label>
  );
}

/** Segmented control with a sliding selection (shared layout). */
export function Segmented({ value, onChange, options, id }) {
  return (
    <div className="segmented" role="group">
      {options.map(([k, label]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>
          {value === k && (
            <motion.span
              layoutId={`seg-${id}`}
              className="absolute inset-0 rounded-md bg-surface"
              style={{ boxShadow: 'var(--shadow-sm)', border: '1px solid var(--c-line)' }}
              transition={spring}
            />
          )}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  );
}

export function Chips({ value, onChange, options }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([k, label]) => (
        <button key={k} type="button" className="chip" aria-pressed={value === k} onClick={() => onChange(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}

/** Multi-select toggle chips. */
export function ToggleChips({ values, onToggle, options }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([k, label]) => (
        <button key={k} type="button" className="chip" aria-pressed={values.includes(k)} onClick={() => onToggle(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}
