/* ─────────────────────────────────────────────────────────────
   Journey store
   Plain mutable state shared between the DOM (scroll, pointer,
   preloader) and the WebGL scene. The scene reads it inside
   useFrame, so scrolling never triggers React re-renders.
   ───────────────────────────────────────────────────────────── */

export const CHAPTERS = [
  { n: '01', label: 'The beginning', short: 'Home', elementId: 'hero-section' },
  { n: '02', label: 'About', short: 'About', elementId: 'about-section' },
  { n: '03', label: 'Selected work', short: 'Work', elementId: 'project-section' },
  { n: '04', label: 'The experience', short: 'Experience', elementId: 'experience-section' },
  { n: '05', label: 'My toolkit', short: 'Toolkit', elementId: 'toolkit-section' },
  { n: '06', label: 'The destination', short: 'Contact', elementId: 'contact-section' },
];

export const journey = {
  /** Continuous chapter position: 0 at the top, 5.x inside the last chapter. */
  t: 0,
  /** Damped copy of t written by the camera rig, read by other scene parts. */
  smoothT: 0,
  chapter: 0,
  /** Pointer in normalized device coordinates (-1..1), y up. */
  mouse: { x: 0, y: 0, active: false },
  /** performance.now() when the intro camera move should begin. */
  introStart: null,
  worldReady: false,
  /** True while an opaque section fills the viewport (rendering pauses). */
  covered: false,
  /** Smoothed scroll speed, 0..1, written by the camera rig. */
  velocity: 0,
  /** Set by the canvas: request a frame when rendering on demand. */
  invalidate: null,
};

/* ── Tiny event bus ─────────────────────────────────────────── */
const listeners = new Map();

export function on(event, fn) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(fn);
  return () => listeners.get(event)?.delete(fn);
}

function emit(event, payload) {
  listeners.get(event)?.forEach((fn) => fn(payload));
}

export function setChapter(index) {
  if (index === journey.chapter) return;
  journey.chapter = index;
  emit('chapter', index);
}

export function setCovered(value) {
  if (value === journey.covered) return;
  journey.covered = value;
  emit('covered', value);
}

/** The bottom nav bar steps aside while the hero pushes into the world. */
let navHidden = false;
export function setNavHidden(value) {
  if (value === navHidden) return;
  navHidden = value;
  emit('navHidden', value);
}

export function markWorldReady() {
  if (journey.worldReady) return;
  journey.worldReady = true;
  emit('ready', true);
}

export function startIntro() {
  if (journey.introStart == null) journey.introStart = performance.now();
  journey.invalidate?.();
}

export function requestFrame() {
  journey.invalidate?.();
}

/* ── Scroll → scene mapping ─────────────────────────────────── */
export const smoothstep = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Piecewise curve through [t, value] keys, eased between each pair. */
export function piecewise(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) return v0 + (v1 - v0) * smoothstep(t0, t1, t);
  }
  return keys[keys.length - 1][1];
}

/*
  Particle formations, in the order they appear:
  0 motes · 1 archipelago halos · 2 ridge · 3 lattice · 4 trails · 5 motes
  Keys are [journey t, formation]; chapters start at whole numbers.
  Chapter 1 (About) covers the canvas, so the jump to the archipelago
  happens out of sight.
*/
const MORPH_KEYS = [
  [0, 0], [1.1, 0], [1.9, 1], [2.88, 1], [3.15, 2], [3.8, 2],
  [4.1, 3], [4.62, 3], [5.05, 4], [5.75, 4], [6, 5],
];

export function particleMorph(t) {
  return piecewise(t, MORPH_KEYS);
}
