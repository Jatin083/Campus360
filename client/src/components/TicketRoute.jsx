import { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { STATUSES } from '../lib/constants';
import { prefersReducedMotion } from '../lib/motion';

const FLOW = ['raised', 'assigned', 'in_progress', 'resolved', 'closed'];

/**
 * The route a request travels. anime.js draws the line up to the current stop
 * and stamps the stop that was just reached, so a status change reads as progress.
 */
export default function TicketRoute({ status, history = [] }) {
  const lineRef = useRef(null);
  const rootRef = useRef(null);
  const prev = useRef(null);
  const idx = FLOW.indexOf(status);
  // Stops sit at the start, the cell centres and the end of a five-column grid.
  const POS = [0, 0.3, 0.5, 0.7, 1];
  const frac = POS[idx] ?? 0;

  const reachedAt = {};
  history.forEach((h) => (reachedAt[h.status] = h.at));

  useEffect(() => {
    const line = lineRef.current;
    const dots = rootRef.current.querySelectorAll('[data-dot]');
    const from = prev.current ?? 0;
    prev.current = frac;

    if (prefersReducedMotion()) {
      line.style.transform = `scaleX(${frac})`;
      return undefined;
    }

    const anims = [];
    const first = from === 0 && frac > 0;
    anims.push(animate(line, { scaleX: { from, to: frac }, duration: first ? 900 : 600, ease: 'inOutQuart' }));
    if (first) {
      anims.push(animate(Array.from(dots).slice(0, idx + 1), { scale: { from: 0.4, to: 1 }, opacity: { from: 0, to: 1 }, delay: stagger(140, { start: 80 }), duration: 420, ease: 'outBack(2)' }));
    } else if (frac !== from) {
      anims.push(animate(dots[idx], { scale: { from: 1.8, to: 1 }, duration: 520, delay: 380, ease: 'outBack(2.4)' }));
    }
    return () => anims.forEach((a) => a.pause());
  }, [frac, idx]);

  return (
    <div ref={rootRef} className="relative">
      <div className="absolute left-[6px] right-[6px] top-[5px] h-px bg-line-strong" />
      <div ref={lineRef} className="absolute left-[6px] right-[6px] top-[5px] h-px origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
      <ol className="relative grid grid-cols-5">
        {FLOW.map((s, i) => {
          const done = i <= idx;
          const current = i === idx;
          return (
            <li key={s} className={`flex flex-col ${i === 0 ? 'items-start' : i === FLOW.length - 1 ? 'items-end text-right' : 'items-center text-center'}`}>
              <span
                data-dot
                className={`h-[11px] w-[11px] rounded-full border-2 ${done ? 'border-accent bg-accent' : 'border-line-strong bg-surface'} ${current ? 'ring-4 ring-accent-soft' : ''}`}
              />
              <span className={`mt-2.5 text-xs sm:text-[13px] ${done ? 'text-primary' : 'text-muted'}`}>{STATUSES[s]}</span>
              {reachedAt[s] && done && (
                <span className="mono mt-0.5 hidden text-[11px] text-muted sm:block">
                  {new Date(reachedAt[s]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
