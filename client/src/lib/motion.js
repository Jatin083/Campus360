import { useEffect, useState } from 'react';
import Lenis from 'lenis';

/*
 * Motion system. One easing curve and a few durations, after Astryx timing tokens.
 * Springs are critically damped (Apple: damping 1.0) unless a gesture carried momentum.
 */
export const EASE = [0.24, 1, 0.4, 1];
export const EASE_EXIT = [0.3, 0, 0.6, 0.6];

export const spring = { type: 'spring', bounce: 0, duration: 0.4 };
export const springSoft = { type: 'spring', bounce: 0, duration: 0.5 };

export const DUR = { fast: 0.175, medium: 0.41 };

/** Page content: one short fade and rise. */
export const pageEnter = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.medium, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: EASE_EXIT } },
};

/** Stagger container for up to six items. */
export const stagger = {
  animate: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
};
export const rise = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.medium, ease: EASE } },
};

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

let lenis = null;

/** Smooth wheel scrolling on the window. Off under reduced motion and on touch. */
export function useLenis() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return undefined;
    lenis = new Lenis({ duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true });
    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenis = null;
    };
  }, [reduced]);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}
