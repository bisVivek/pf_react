import { Fragment, useEffect, useRef } from 'react';
import { loadScrollTrigger, prefersReducedMotion } from './motion';

/*
  Tagline reveal (landing-page-design B11). Words start at a muted
  28% and move to full color one at a time, in reading order, as the
  block scrolls past a trigger line. Scrubbed by ScrollTrigger, which
  batches scroll work through requestAnimationFrame.
*/
export default function WordReveal({ text, as: Tag = 'p', className = '' }) {
  const ref = useRef(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const spans = el.querySelectorAll('[data-word]');

    if (prefersReducedMotion()) {
      spans.forEach((span) => { span.style.opacity = '1'; });
      return undefined;
    }

    let ctx;
    let cancelled = false;
    loadScrollTrigger().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          spans,
          { opacity: 0.28 },
          {
            opacity: 1,
            ease: 'power3.out',
            stagger: 0.12,
            duration: 0.5,
            scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 40%', scrub: 0.8 },
          }
        );
      }, el);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [text]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span data-word aria-hidden="true" style={{ opacity: 0.28 }}>
            {word}
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}
