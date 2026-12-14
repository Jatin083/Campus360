import { useEffect, useState } from 'react';

/** Accent ("point") colours: buttons, links, brand bands. */
export const THEMES = [
  { id: 'pine', label: 'Pine', swatch: '#0f5c4f' },
  { id: 'orange', label: 'Orange', swatch: '#ff6a13' },
  { id: 'blue', label: 'Blue', swatch: '#1f4fd1' },
  { id: 'red', label: 'Red', swatch: '#c8282f' },
  { id: 'gold', label: 'Gold', swatch: '#e3a400' },
];

/** Background grounds. */
export const BACKGROUNDS = [
  { id: 'cream', label: 'Cream', swatch: '#f6f3ec' },
  { id: 'white', label: 'White', swatch: '#ffffff' },
  { id: 'stone', label: 'Stone', swatch: '#eff1f3' },
  { id: 'sand', label: 'Sand', swatch: '#efe6d6' },
  { id: 'dark', label: 'Dark', swatch: '#111413' },
];

const AXES = {
  theme: { key: 'c360_theme', attr: 'data-theme', list: THEMES, fallback: 'pine' },
  bg: { key: 'c360_bg', attr: 'data-bg', list: BACKGROUNDS, fallback: 'cream' },
};
const listeners = { theme: new Set(), bg: new Set() };

function read(axis) {
  const a = AXES[axis];
  try {
    const v = localStorage.getItem(a.key);
    return a.list.some((x) => x.id === v) ? v : a.fallback;
  } catch {
    return a.fallback;
  }
}

/** Applies a value with a short cross-fade and remembers it on this device. */
function apply(axis, id) {
  const a = AXES[axis];
  const root = document.documentElement;
  root.classList.add('theme-fade');
  if (id === a.fallback) root.removeAttribute(a.attr);
  else root.setAttribute(a.attr, id);
  window.setTimeout(() => root.classList.remove('theme-fade'), 350);
  try {
    localStorage.setItem(a.key, id);
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
  listeners[axis].forEach((fn) => fn(id));
  window.dispatchEvent(new CustomEvent('c360-theme', { detail: { axis, id } }));
}

function useAxis(axis) {
  const [v, set] = useState(() => read(axis));
  useEffect(() => {
    listeners[axis].add(set);
    return () => listeners[axis].delete(set);
  }, [axis]);
  return v;
}

export const getTheme = () => read('theme');
export const setTheme = (id) => apply('theme', id);
export const useTheme = () => useAxis('theme');

export const getBackground = () => read('bg');
export const setBackground = (id) => apply('bg', id);
export const useBackground = () => useAxis('bg');
