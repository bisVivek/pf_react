import { memo, useEffect, useRef, useState } from 'react';
import { CHAPTERS, journey, on } from '../three/journey';
import { scrollToTarget } from '../utils/motion';
import { PORTFOLIO_DATA } from '../data/portfolioData';

/*
  Bottom nav bar: logomark, the current section's name and a menu
  toggle. It reads the surface behind it (the nearest data-nav-theme
  under its center) and switches between a dark and a light skin, so
  it stays legible over the world, the dark stage and cream panels.
  It steps aside while the hero pushes into the world.
*/

function PeaksMark({ className = '' }) {
  return (
    <svg viewBox="0 0 40 24" className={className} aria-hidden="true">
      <path d="M2 22 L13 6 L20 15 L26 8 L38 22 Z" fill="currentColor" />
      <path d="M13 6 L16.5 11 L13 10 L10 12 Z" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

const SiteNav = memo(function SiteNav({ visible }) {
  const [chapter, setChapter] = useState(journey.chapter);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [theme, setTheme] = useState('light');
  const barRef = useRef(null);
  const firstLinkRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => on('chapter', setChapter), []);
  useEffect(() => on('navHidden', setHidden), []);

  /* Sample the surface under the bar's center, a few times a second while scrolling. */
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const sample = () => {
      raf = 0;
      const bar = barRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const stack = document.elementsFromPoint(x, y);
      for (const el of stack) {
        if (bar.contains(el)) continue;
        const holder = el.closest('[data-nav-theme]');
        if (holder) {
          setTheme(holder.getAttribute('data-nav-theme'));
          return;
        }
      }
      setTheme('light');
    };
    const onScroll = () => {
      const now = performance.now();
      if (raf || now - last < 90) return;
      last = now;
      raf = requestAnimationFrame(sample);
    };
    sample();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    const settle = setInterval(sample, 600);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      clearInterval(settle);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.lenisInstance?.stop?.();
    const focusTimer = setTimeout(() => firstLinkRef.current?.focus(), 120);
    const toggle = toggleRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      window.lenisInstance?.start?.();
      clearTimeout(focusTimer);
      toggle?.focus();
    };
  }, [open]);

  const go = (index) => {
    setOpen(false);
    if (index === 0) {
      scrollToTarget(0, 2);
      return;
    }
    requestAnimationFrame(() => scrollToTarget(document.getElementById(CHAPTERS[index].elementId), 2));
  };

  const dark = theme === 'dark' && !open;
  const shown = visible && (!hidden || open);
  const skin = dark
    ? 'border-white/10 bg-[#0d1311]/80 text-cream shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
    : 'border-forest/10 bg-cream/80 text-forest shadow-[0_20px_50px_rgba(23,54,43,0.14)]';

  return (
    <>
      <style>{`
        @keyframes nav-label-in { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .nav-label { animation: none !important; } }
      `}</style>

      <nav
        aria-label="Site"
        className={`pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 transition-[opacity,transform] duration-700 ease-base md:bottom-7 ${
          shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <div
          ref={barRef}
          className={`pointer-events-auto grid h-16 w-full max-w-[680px] grid-cols-[auto_1fr_auto] items-center border backdrop-blur-xl transition-[background-color,border-color,color,box-shadow] duration-500 ease-base ${skin}`}
        >
          <button
            type="button"
            onClick={() => go(0)}
            aria-label="Back to the beginning"
            className="flex h-full items-center px-5 transition-opacity duration-300 ease-base hover:opacity-70"
          >
            <PeaksMark className="h-5 w-9" />
          </button>

          <span className="relative flex h-5 items-center justify-center overflow-hidden" aria-live="polite">
            <span
              key={chapter}
              className="nav-label title-4 uppercase tracking-[0.08em]"
              style={{ animation: 'nav-label-in 0.5s cubic-bezier(0.22,1,0.36,1) both' }}
            >
              {CHAPTERS[chapter].short}
            </span>
          </span>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-full w-16 items-center justify-center transition-opacity duration-300 ease-base hover:opacity-70"
          >
            <span
              className="absolute h-px w-8 bg-current transition-transform duration-500 ease-base"
              style={{ transform: open ? 'rotate(45deg)' : 'translateY(-4px)' }}
            />
            <span
              className="absolute h-px w-8 bg-current transition-transform duration-500 ease-base"
              style={{ transform: open ? 'rotate(-45deg)' : 'translateY(4px)' }}
            />
          </button>
        </div>
      </nav>

      {/* Full height menu */}
      <div
        id="site-menu"
        inert={!open}
        className={`fixed inset-0 z-[45] flex flex-col justify-center bg-cream/95 px-8 pb-24 backdrop-blur-xl transition-opacity duration-500 ease-base md:px-24 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <ol className="space-y-2">
          {CHAPTERS.map((ch, i) => (
            <li
              key={ch.n}
              className={`transition-[opacity,transform] duration-500 ease-base ${open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
              style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : '0ms' }}
            >
              <button
                ref={i === 0 ? firstLinkRef : undefined}
                type="button"
                onClick={() => go(i)}
                aria-current={i === chapter ? 'step' : undefined}
                className="group flex items-baseline gap-4 py-1 text-left"
              >
                <span className="caption-6 text-forest-500">{ch.n}</span>
                <span
                  className={`heading-3 transition-[transform,color] duration-300 ease-base group-hover:translate-x-2 md:heading-2 ${
                    i === chapter ? 'text-forest' : 'text-forest/55 group-hover:text-forest'
                  }`}
                >
                  {ch.label}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <a
          href={`mailto:${PORTFOLIO_DATA.profile.email}`}
          className={`body-2 mt-12 text-forest underline decoration-forest/30 underline-offset-4 transition-[opacity,transform] duration-500 ease-base ${
            open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
          style={{ transitionDelay: open ? '400ms' : '0ms' }}
        >
          {PORTFOLIO_DATA.profile.email}
        </a>
      </div>
    </>
  );
});

export default SiteNav;
