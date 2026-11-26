import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './motion';

/* Counts up to a value the first time it scrolls into view. Writes to the DOM directly. */
export default function CountUp({ value, decimals = 0, suffix = '', duration = 1600, className = '' }) {
  const ref = useRef(null);
  const format = (n) => `${n.toFixed(decimals)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) {
      el.textContent = format(value);
      return undefined;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - p) ** 4;
          el.textContent = format(value * eased);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, suffix, duration]);

  return (
    <span ref={ref} className={className}>
      {format(0)}
    </span>
  );
}
