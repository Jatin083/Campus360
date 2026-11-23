import { useEffect, useState } from 'react';

export const THEMES = [
  { id: 'pine', label: 'Pine', swatch: '#0f5c4f' },
  { id: 'orange', label: 'Orange', swatch: '#ff6a13' },
  { id: 'blue', label: 'Blue', swatch: '#1f4fd1' },
];

const KEY = 'c360_theme';
const listeners = new Set();

export function getTheme() {
  try {
    const t = localStorage.getItem(KEY);
    return THEMES.some((x) => x.id === t) ? t : 'pine';
  } catch {
    return 'pine';
  }
}

/** Applies a theme with a short cross-fade and remembers it on this device. */
export function setTheme(id) {
  const root = document.documentElement;
  root.classList.add('theme-fade');
  if (id === 'pine') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', id);
  window.setTimeout(() => root.classList.remove('theme-fade'), 350);
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* storage blocked: the theme lasts for this visit */
  }
  listeners.forEach((fn) => fn(id));
  window.dispatchEvent(new CustomEvent('c360-theme', { detail: id }));
}

export function useTheme() {
  const [theme, set] = useState(getTheme);
  useEffect(() => {
    listeners.add(set);
    return () => listeners.delete(set);
  }, []);
  return theme;
}
