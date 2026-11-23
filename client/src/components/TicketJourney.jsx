import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { MapPin } from 'lucide-react';
import { prefersReducedMotion } from '../lib/motion';

const STOPS = [
  { key: 'raised', label: 'Raised', who: 'Jatin, Hostel B', time: '09:12' },
  { key: 'assigned', label: 'Assigned', who: 'Maintenance', time: '09:20' },
  { key: 'in_progress', label: 'In progress', who: 'Ravi Kumar', time: '10:05' },
  { key: 'resolved', label: 'Resolved', who: 'Regulator replaced', time: '11:40' },
];

/**
 * The auth screen's one moment: a real request ticket travelling from raised to resolved.
 * GSAP plays it once on load: the route line draws, each stop lands, the deadline ticks down.
 */
export default function TicketJourney() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    const ctx = gsap.context(() => {
      const stops = gsap.utils.toArray('[data-stop]');
      const dots = gsap.utils.toArray('[data-dot]');
      const sla = { h: 24 };
      const slaEl = el.querySelector('[data-sla]');
      const statusEl = el.querySelector('[data-status]');

      if (prefersReducedMotion()) {
        gsap.set('[data-line]', { scaleY: 1 });
        slaEl.textContent = 'Resolved in 2h 28m';
        return;
      }

      gsap.set('[data-line]', { scaleY: 0, transformOrigin: 'top' });
      gsap.set(stops, { opacity: 0.35 });
      gsap.set(dots, { scale: 0.5, opacity: 0.3 });
      gsap.set('[data-rating]', { opacity: 0, y: 6 });
      slaEl.textContent = '24h left';

      const tl = gsap.timeline({ delay: 0.5, defaults: { ease: 'power3.out' } });
      STOPS.forEach((s, i) => {
        tl.to(dots[i], { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' }, i === 0 ? '>-0.1' : '>')
          .to(stops[i], { opacity: 1, duration: 0.35 }, '<')
          .call(() => (statusEl.textContent = s.label), null, '<');
        if (i < STOPS.length - 1) {
          tl.to(`[data-line="${i}"]`, { scaleY: 1, duration: 0.5, ease: 'power2.inOut' }, '>+0.25')
            .to(sla, { h: 24 - (i + 1) * 0.7, duration: 0.5, onUpdate: () => (slaEl.textContent = `${Math.ceil(sla.h)}h left`) }, '<');
        }
      });
      tl.call(() => (slaEl.textContent = 'Resolved in 2h 28m'));
      tl.to('[data-rating]', { opacity: 1, y: 0, duration: 0.4 }, '>+0.1');
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="w-full max-w-[400px] overflow-hidden rounded-[18px] border border-line bg-surface" style={{ boxShadow: 'var(--shadow-float)' }}>
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <span className="mono text-xs text-muted">C360-4F2A1</span>
        <span className="tag">
          <span className="dot bg-accent" />
          <span data-status>Raised</span>
        </span>
      </div>
      <div className="px-5 pb-5 pt-4">
        <p className="text-[17px] text-primary">Fan not working in Room 214</p>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-secondary">
          <MapPin size={14} strokeWidth={1.5} /> Boys Hostel B, Room 214
        </p>
        <p className="mono mt-3 text-xs text-muted">
          Electrical · Medium priority · <span data-sla>24h left</span>
        </p>

        <ol className="mt-6">
          {STOPS.map((s, i) => (
            <li key={s.key} className="relative flex gap-3 pb-5 last:pb-0" data-stop>
              <div className="relative flex w-3 shrink-0 justify-center">
                <span data-dot className="relative z-10 mt-1 h-2.5 w-2.5 rounded-full" style={{ background: i === 3 ? 'var(--c-success)' : 'var(--c-accent)' }} />
                {i < STOPS.length - 1 && <span data-line={i} className="absolute top-4 h-[calc(100%-8px)] w-px bg-accent" />}
              </div>
              <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-primary">{s.label}</p>
                  <p className="truncate text-[13px] text-secondary">{s.who}</p>
                </div>
                <span className="mono text-xs text-muted">{s.time}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="ticket-edge" />
      <div data-rating className="flex items-center justify-between bg-body px-5 py-3">
        <span className="text-[13px] text-secondary">Rated by Jatin</span>
        <span className="mono text-[13px]" style={{ color: 'var(--c-star)' }}>
          ★★★★<span className="text-line-strong">★</span>
        </span>
      </div>
    </div>
  );
}
