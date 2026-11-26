/* Device capability tiers for the WebGL world. */

export function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function getTier() {
  if (typeof window === 'undefined') return 'mid';
  const width = window.innerWidth;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  const fewCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;

  if (width < 768 || (coarse && width < 1024)) return 'low';
  if (width < 1200 || coarse || lowMemory || fewCores) return 'mid';
  return 'high';
}

export const TIER_SETTINGS = {
  high: { particles: 16000, dpr: [1, 1.75], clouds: 30, trees: 150, ranges: 11, antialias: true, fov: 40, pointSize: 2.4 },
  mid: { particles: 7600, dpr: [1, 1.5], clouds: 20, trees: 96, ranges: 8, antialias: true, fov: 44, pointSize: 2.4 },
  low: { particles: 3400, dpr: [1, 1.25], clouds: 12, trees: 56, ranges: 6, antialias: false, fov: 54, pointSize: 2.8 },
};
