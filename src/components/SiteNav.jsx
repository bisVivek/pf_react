import { memo, useEffect, useRef, useState } from 'react';
import { CHAPTERS, journey, on } from '../three/journey';
import { scrollToTarget } from '../utils/motion';
import { PORTFOLIO_DATA } from '../data/portfolioData';

/*
  Minimal navigation: a floating translucent pill with the current
  chapter (animated swap) and a menu toggle that morphs into a close
  icon; a chapter rail on the right edge for large screens; a full
  height menu panel whose links arrive one after another.
*/
const SiteNav = memo(function SiteNav({ visible }) {
  const [chapter, setChapter] = useState(journey.chapter);
  const [open, setOpen] = useState(false);
  const firstLinkRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => on('chapter', setChapter), []);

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
    // Let the panel release the scroll lock before travelling.
    requestAnimationFrame(() => scrollToTarget(document.getElementById(CHAPTERS[index].elementId), 2));
  };

  const current = CHAPTERS[chapter];

  return (
    <>
      <style>{`
        @keyframes nav-label-in { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .nav-label { animation: none !important; } }
      `}</style>

      {/* The hero chapter has its own corner HUD; the pill arrives once the climb starts. */}
      <nav
        aria-label="Chapters"
        className={`fixed inset-x-0 top-4 z-50 flex justify-center px-4 transition-[opacity,transform] duration-700 ease-base ${
          visible && (chapter > 0 || open) ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 rounded-full border border-forest/10 bg-cream/70 py-1.5 pl-4 pr-1.5 shadow-[0_8px_30px_rgba(23,54,43,0.08)] backdrop-blur-md">
          <button type="button" onClick={() => go(0)} className="title-4 whitespace-nowrap text-forest">
            Vivek Bisht
          </button>
          <span className="h-4 w-px bg-forest/15" aria-hidden="true" />
          <span className="relative hidden h-4 w-52 overflow-hidden sm:block" aria-live="polite">
            <span
              key={chapter}
              className="nav-label caption-6 absolute inset-0 truncate text-forest-700"
              style={{ animation: 'nav-label-in 0.5s cubic-bezier(0.22,1,0.36,1) both' }}
            >
              {current.n} · {current.label}
            </span>
          </span>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream transition-[transform,background-color] duration-300 ease-base hover:bg-forest-700 active:scale-[0.96]"
          >
            <span
              className="absolute h-px w-4 bg-current transition-transform duration-500 ease-base"
              style={{ transform: open ? 'rotate(45deg)' : 'translateY(-3px)' }}
            />
            <span
              className="absolute h-px w-4 bg-current transition-transform duration-500 ease-base"
              style={{ transform: open ? 'rotate(-45deg)' : 'translateY(3px)' }}
            />
          </button>
        </div>
      </nav>

      {/* Chapter rail (large screens), hidden while the work section shows its own rail */}
      <ol
        aria-label="Chapter progress"
        className={`fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 transition-opacity duration-500 ease-base lg:flex ${
          visible && chapter !== 3 ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {CHAPTERS.map((ch, i) => (
          <li key={ch.n}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={i === chapter ? 'step' : undefined}
              aria-label={`${ch.n} ${ch.label}`}
              className="group flex items-center gap-8 py-1"
            >
              <span
                className={`caption-6 text-forest-700 transition-[opacity,transform] duration-300 ease-base ${
                  i === chapter ? 'opacity-100' : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block h-px w-6 origin-right transition-[transform,background-color] duration-500 ease-base ${
                  i === chapter ? 'scale-x-[1.8] bg-forest' : 'bg-forest/30 group-hover:bg-forest/60'
                }`}
              />
            </button>
          </li>
        ))}
      </ol>

      {/* Full height menu */}
      <div
        id="site-menu"
        inert={!open}
        className={`fixed inset-0 z-[45] flex flex-col justify-center bg-cream/95 px-8 backdrop-blur-xl transition-opacity duration-500 ease-base md:px-24 ${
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
