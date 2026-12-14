import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { useReducedMotion } from '../../lib/motion';

/** #8 Blur-in text: each word sharpens into place, once, on load. */
export function BlurIn({ text, className = '', delay = 0, as: Tag = 'h1' }) {
  const reduced = useReducedMotion();
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          aria-hidden="true"
          className="inline-block whitespace-pre"
          initial={reduced ? false : { opacity: 0, filter: 'blur(14px)', y: 14 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.07 }}
        >
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </Tag>
  );
}

/** #10 Word-by-word reveal, scrubbed to the scroll inside its own pinned section.
 *  `cards` are keyed to highlighted words: each card lights up when its word is read. */
export function WordReveal({ text, highlight = [], cards = [] }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const words = text.split(' ');
  const clean = (w) => w.replace(/[.,]/g, '');
  const range = (i) => {
    const start = (i / words.length) * 0.8;
    return [start, start + (1.6 / words.length) * 0.8];
  };
  return (
    <section ref={ref} className="relative border-t border-line" style={{ height: reduced ? 'auto' : '140vh' }} aria-label="Why Campus360">
      <div className={`${reduced ? 'py-24' : 'sticky top-0 min-h-screen'} flex items-center`}>
        <div className="shell w-full py-16">
          <p className="font-display max-w-[1280px] text-[clamp(30px,4.6vw,76px)] leading-[1.1] text-primary">
            {words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={range(i)} word={w} accent={highlight.includes(clean(w))} reduced={reduced} />
            ))}
          </p>
          {cards.length > 0 && (
            <div className="mt-14 grid gap-4 sm:grid-cols-3">
              {cards.map((c) => {
                const i = words.findIndex((w) => clean(w) === c.word);
                return <RevealCard key={c.word} card={c} progress={scrollYProgress} at={range(Math.max(0, i))[1]} reduced={reduced} />;
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function RevealCard({ card, progress, at, reduced }) {
  const opacity = useTransform(progress, [at - 0.04, at + 0.02], [0.35, 1]);
  const y = useTransform(progress, [at - 0.04, at + 0.02], [10, 0]);
  return (
    <motion.div style={reduced ? undefined : { opacity, y }} className="rounded-[18px] border border-line bg-body p-5">
      <p className="text-[13px] text-secondary">{card.label}</p>
      <p className="mt-2 text-[18px] text-primary">{card.value}</p>
      <p className="mt-1 text-[13px] text-muted">{card.note}</p>
    </motion.div>
  );
}

function Word({ progress, range, word, accent, reduced }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity: reduced ? 1 : opacity }} className={accent ? 'text-accent' : undefined}>
      {word}{' '}
    </motion.span>
  );
}

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';

/** #9 Text scramble: the value decodes into place when it scrolls into view. */
export function Scramble({ text, className = '', duration = 900 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduced = useReducedMotion();
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!inView || reduced) {
      setOut(text);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const fixed = Math.floor(p * text.length);
      setOut(
        text
          .split('')
          .map((ch, i) => (i < fixed || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('')
      );
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, text, duration]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  );
}

/** #15 Spotlight: the card tracks the pointer into two CSS variables. */
export function Spotlight({ as: Tag = 'div', className = '', children, ...rest }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return (
    <Tag className={`spotlight ${className}`} onPointerMove={onMove} {...rest}>
      {children}
    </Tag>
  );
}

/** #12 Stacking scroll cards: each card pins under the last and the one beneath settles back. */
export function StackCards({ items, render }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <div ref={ref} className="relative">
      {items.map((item, i) => (
        <StackCard key={i} i={i} n={items.length} progress={scrollYProgress} reduced={reduced}>
          {render(item, i)}
        </StackCard>
      ))}
    </div>
  );
}

function StackCard({ i, n, progress, reduced, children }) {
  const start = i / n;
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - 1 - i) * 0.04]);
  const filter = useTransform(progress, [start, Math.min(1, start + 1 / n)], ['brightness(1)', i === n - 1 ? 'brightness(1)' : 'brightness(0.97)']);
  return (
    <div className={reduced ? 'mb-6' : 'sticky'} style={reduced ? undefined : { top: `${96 + i * 28}px`, height: '78vh', minHeight: 460 }}>
      <motion.div style={reduced ? undefined : { scale, filter, transformOrigin: 'top center' }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}
