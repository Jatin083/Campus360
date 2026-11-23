import { useEffect, useState } from 'react';

/*
 * Interface sounds (click, hover, toggle), synthesised with Web Audio so no
 * files are downloaded. Off by default; the visitor turns them on and the
 * choice is remembered on this device.
 */
let ctx = null;
let enabled = false;
const listeners = new Set();

try {
  enabled = localStorage.getItem('c360_sound') === 'on';
} catch {
  enabled = false;
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip({ freq = 880, to = freq, dur = 0.05, gain = 0.04, type = 'sine' }) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sound = {
  click() {
    if (enabled) blip({ freq: 620, to: 420, dur: 0.06, gain: 0.05, type: 'triangle' });
  },
  hover() {
    if (enabled) blip({ freq: 1400, to: 1500, dur: 0.025, gain: 0.012 });
  },
  toggle(on) {
    // The toggle plays even while turning sound on, so the change is heard.
    blip(on ? { freq: 520, to: 880, dur: 0.12, gain: 0.05 } : { freq: 700, to: 380, dur: 0.12, gain: 0.04 });
  },
};

export function setSoundEnabled(on) {
  enabled = on;
  try {
    localStorage.setItem('c360_sound', on ? 'on' : 'off');
  } catch {
    /* storage blocked: keep the choice for this visit only */
  }
  listeners.forEach((fn) => fn(on));
}

export function useSoundEnabled() {
  const [on, setOn] = useState(enabled);
  useEffect(() => {
    listeners.add(setOn);
    return () => listeners.delete(setOn);
  }, []);
  return on;
}

/** Props that add click and hover sounds to any element. */
export const withSound = { onPointerDown: () => sound.click(), onPointerEnter: (e) => e.pointerType === 'mouse' && sound.hover() };
