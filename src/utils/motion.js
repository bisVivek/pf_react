/* Shared lazy loaders and helpers for GSAP based motion. */

let scrollTriggerPromise;

/** Loads GSAP + ScrollTrigger once and registers the plugin. */
export function loadScrollTrigger() {
  if (!scrollTriggerPromise) {
    scrollTriggerPromise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, s]) => {
      const gsap = g.gsap || g.default;
      gsap.registerPlugin(s.ScrollTrigger);
      return { gsap, ScrollTrigger: s.ScrollTrigger };
    });
  }
  return scrollTriggerPromise;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Smooth scroll to an element or y offset, through Lenis when it is running. */
export function scrollToTarget(target, duration = 1.6) {
  const lenis = window.lenisInstance;
  if (lenis && typeof lenis.scrollTo === 'function') {
    lenis.scrollTo(target, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
  else target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Scroll to the center of project i's segment inside the pinned work section. */
export function scrollToWorkStop(index, total = 4) {
  const el = document.getElementById('project-section');
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const scrollable = el.offsetHeight - window.innerHeight;
  scrollToTarget(top + (scrollable * (index + 0.5)) / total, 2.2);
}
