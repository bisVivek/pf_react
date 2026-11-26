/* ─────────────────────────────────────────────────────────────
   Journey store
   Plain mutable state shared between the DOM (scroll, pointer,
   preloader) and the WebGL scene. The scene reads it inside
   useFrame, so scrolling never triggers React re-renders.
   ───────────────────────────────────────────────────────────── */

export const CHAPTERS = [
  { n: '01', label: 'The beginning', elementId: 'hero-section' },
  { n: '02', label: 'The journey', elementId: 'journey-section' },
  { n: '03', label: 'The experience', elementId: 'experience-section' },
  { n: '04', label: 'Selected work', elementId: 'project-section' },
  { n: '05', label: 'My toolkit', elementId: 'toolkit-section' },
  { n: '06', label: 'The destination', elementId: 'contact-section' },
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
  0 motes · 1 terrain · 2 waves · 3 ridge · 4 motes (archipelago)
  5 geometric lattice · 6 glowing trails · 7 motes
  Keys are [journey t, formation]; chapters start at whole numbers.
*/
const MORPH_KEYS = [
  [0, 0], [0.55, 0], [0.98, 1], [1.42, 1], [1.8, 2], [1.95, 2], [2.2, 3], [2.85, 3],
  [3.1, 4], [3.88, 4], [4.1, 5], [4.62, 5], [5.05, 6], [5.75, 6], [6, 7],
];

export function particleMorph(t) {
  return piecewise(t, MORPH_KEYS);
}
