import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { animate, stagger } from 'animejs';
import { prefersReducedMotion } from '../lib/motion';

/*
 * The Campus360 mark: a ring in four segments, one for each stage a request
 * passes through (raised, assigned, resolved, rated), closing the full 360.
 * Pine, lawn, sun and brick: the campus palette in one glyph.
 */
const R = 20;
const C = 2 * Math.PI * R;
const GAP = 6;
const SEG = C / 4 - GAP;
const COLORS = ['var(--c-pine)', 'var(--c-lawn)', 'var(--c-sun)', 'var(--c-brick)'];
const OFFSET_DEG = (GAP / 2 / C) * 360;

export function LogoMark({ size = 24, draw = false, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!draw || prefersReducedMotion()) return undefined;
    const segs = ref.current.querySelectorAll('[data-seg]');
    const a = animate(segs, {
      strokeDashoffset: { from: SEG, to: 0 },
      duration: 700,
      delay: stagger(110, { start: 150 }),
      ease: 'outQuart',
    });
    const dot = animate(ref.current.querySelector('[data-dot]'), { scale: { from: 0, to: 1 }, duration: 500, delay: 650, ease: 'outBack(2)' });
    return () => {
      a.pause();
      dot.pause();
    };
  }, [draw]);

  return (
    <svg ref={ref} viewBox="0 0 64 64" width={size} height={size} className={`logo-mark shrink-0 ${className}`} aria-hidden="true">
      <g className="logo-ring" style={{ transformOrigin: '32px 32px' }}>
        {COLORS.map((c, i) => (
          <circle
            key={c}
            data-seg
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke={c}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${SEG} ${C}`}
            strokeDashoffset={0}
            transform={`rotate(${-90 + i * 90 + OFFSET_DEG} 32 32)`}
          />
        ))}
      </g>
      <circle data-dot cx="32" cy="32" r="5" fill="var(--c-pine)" style={{ transformOrigin: '32px 32px', transformBox: 'fill-box' }} />
    </svg>
  );
}

/** Mark plus wordmark. On hover the ring turns one stage. */
export default function Logo({ to = '/', size = 26, draw = false, className = '' }) {
  return (
    <Link to={to} className={`logo group flex items-center gap-2.5 ${className}`} aria-label="Campus360 home">
      <LogoMark size={size} draw={draw} />
      <span className="text-[17px] font-medium tracking-[-0.02em] text-primary">
        Campus<span className="text-accent">360</span>
      </span>
    </Link>
  );
}
