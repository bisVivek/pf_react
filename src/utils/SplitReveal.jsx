import { useEffect, useRef } from 'react';

/* ─────────────────────────────────────────────────────────────
   SplitReveal — masked character-by-character text reveal.
   Each word is an overflow-hidden mask; characters start
   translated below the mask and stagger up into view, either
   when scrolled into view (mode="inview") or immediately on
   mount (mode="mount", useful for key-swapped headlines).
   Respects prefers-reduced-motion.
   ───────────────────────────────────────────────────────────── */

let gsapPromise;
const loadGsap = () => {
  if (!gsapPromise) gsapPromise = import('gsap').then((m) => m.default || m.gsap);
  return gsapPromise;
};

export default function SplitReveal({
  text,
  as: Tag = 'span',
  className = '',
  mode = 'inview',
  stagger = 0.028,
  duration = 1.05,
  delay = 0,
  once = true,
  active = true,
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return undefined;

    const chars = root.querySelectorAll('[data-sr-char]');
    if (!chars.length) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      chars.forEach((c) => { c.style.transform = 'none'; });
      return undefined;
    }

    let cancelled = false;
    let observer;

    const play = async () => {
      const gsap = await loadGsap();
      if (cancelled) return;
      gsap.to(chars, {
        yPercent: 0,
        y: 0,
        duration,
        delay,
        ease: 'power4.out',
        stagger,
        overwrite: 'auto',
      });
    };

    if (mode === 'mount') {
      play();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            play();
            if (once) observer.disconnect();
          }
        },
        { threshold: 0.3 }
      );
      observer.observe(root);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [text, mode, stagger, duration, delay, once, active]);

  const words = String(text).split(' ');

  return (
    <Tag ref={rootRef} className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span
          key={`${word}-${wi}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-top"
        >
          {word.split('').map((ch, ci) => (
            <span
              key={ci}
              data-sr-char
              className="inline-block will-change-transform"
              style={{ transform: 'translateY(115%)' }}
            >
              {ch}
            </span>
          ))}
          {wi < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
