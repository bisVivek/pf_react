import { memo, useEffect, useRef, useState, useCallback } from 'react';
import { PROJECT_META } from '../data/projectMeta';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import SplitReveal from '../utils/SplitReveal';
import { scrollToWorkStop } from '../utils/motion';

/*
  04 · Selected work
  A transparent overlay on the 3D flight through the project
  archipelago. The section pins while the page scrolls through a tall
  wrapper; progress picks the project and the camera flies to its
  island. The DOM contributes the title, HUD meta, a preview card
  that emerges with each arrival, and the thumbnail rail.
*/

const SHOWCASE_META = {
  zofanso: {
    typology: 'MULTIVENDOR ECOMMERCE',
    platform: 'ANDROID · IOS · WEB',
    stack: 'FLUTTER · FIREBASE · LARAVEL · GETX',
    status: 'LIVE ON STORES',
  },
  erizo: {
    typology: 'MARKETPLACE',
    platform: 'ANDROID · IOS',
    stack: 'FLUTTER · FIREBASE · FCM · LARAVEL',
    status: 'COMPLETED',
  },
  padelmagic: {
    typology: 'WEAR OS EXPERIENCE',
    platform: 'SMARTWATCH',
    stack: 'FLUTTER · DART · WEAR OS',
    status: 'LIVE ON PLAY STORE',
  },
  'shift-fiji': {
    typology: 'REAL ESTATE',
    platform: 'ANDROID · IOS',
    stack: 'FLUTTER · DART · WEBVIEW',
    status: 'LIVE ON STORES',
  },
};

const DESCRIPTIONS = Object.fromEntries(PORTFOLIO_DATA.projects.map((p) => [p.slug, p.description]));
const TOTAL = PROJECT_META.length;

const MetaItem = ({ label, value, className = '' }) => (
  <span className={`sm:whitespace-nowrap ${className}`}>
    <span className="text-white/70">{label}: </span>
    <span className="font-semibold text-white">{value}</span>
  </span>
);

const ShowcaseSection = memo(function ShowcaseSection({ onOpenProject }) {
  const wrapRef = useRef(null);
  const progressFillRef = useRef(null);
  const [active, setActive] = useState(0);

  const project = PROJECT_META[active];
  const meta = SHOWCASE_META[project.slug] ?? SHOWCASE_META.zofanso;

  /* Wrapper scroll progress → active project (rAF throttled). */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      const p = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
      if (progressFillRef.current) progressFillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      const index = Math.min(TOTAL - 1, Math.floor(p * TOTAL));
      setActive((prev) => (prev === index ? prev : index));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const selectProject = useCallback((i) => scrollToWorkStop(i, TOTAL), []);

  return (
    <div ref={wrapRef} className="relative" style={{ height: `${TOTAL * 100 + 100}vh` }}>
      <section
        data-nav-theme="light"
        className="sticky top-0 h-[100svh] w-full select-none overflow-hidden"
        aria-label="Selected work"
      >
        <style>{`
          @keyframes sw-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
          @keyframes sw-window { from { opacity: 0; transform: translateY(12%) scale(0.92); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) {
            .sw-anim, .sw-window { animation: sw-fade 0.4s linear both !important; }
            @keyframes sw-fade { from { opacity: 0 } to { opacity: 1 } }
          }
        `}</style>

        {/* HUD */}
        <div className="caption-6 pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between px-6 pt-8 text-forest-700 md:px-12">
          <span className="font-semibold text-forest">03 · Selected work</span>
          <span className="hidden max-w-[320px] text-center normal-case tracking-[0.04em] md:block">
            Four destinations in the archipelago, each app shipped and live.
          </span>
          <span className="tabular-nums">
            {String(active + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
          </span>
        </div>

        {/* Stage */}
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <button
            type="button"
            key={`window-${project.slug}`}
            onClick={() => onOpenProject?.(project)}
            className="sw-window group relative aspect-video w-[min(74vw,460px)] overflow-hidden rounded-3xl border border-white/60 shadow-[0_30px_70px_rgba(23,54,43,0.35)] focus-visible:outline-white"
            style={{ animation: 'sw-window 1.1s 0.15s cubic-bezier(0.22,1,0.36,1) both' }}
            aria-label={`Open ${project.title} case study`}
          >
            <img
              src={project.img}
              alt=""
              className="h-full w-full object-cover saturate-[0.85] transition-transform duration-700 ease-base group-hover:scale-105 group-hover:saturate-100"
            />
            <span className="absolute inset-0 bg-forest/10 transition-opacity duration-500 ease-base group-hover:opacity-0" />
            <span className="button-sm absolute bottom-3 right-3 rounded-full bg-cream/90 px-3 py-1 text-forest opacity-0 transition-[opacity,transform] duration-300 ease-base group-hover:-translate-y-0.5 group-hover:opacity-100">
              Open case study
            </span>
          </button>

          <SplitReveal
            key={`title-${project.slug}`}
            text={project.title}
            as="h3"
            mode="mount"
            stagger={0.035}
            duration={0.95}
            className="-mt-8 text-6xl font-bold uppercase tracking-tight text-white [text-shadow:0_6px_28px_rgba(23,54,43,0.45)] sm:-mt-12 sm:text-8xl lg:text-9xl"
          />

          <div
            key={`meta-${project.slug}`}
            className="sw-anim caption-6 mt-4 flex flex-col items-center gap-2 [text-shadow:0_1px_10px_rgba(23,54,43,0.5)]"
            style={{ animation: 'sw-rise 0.9s 0.2s cubic-bezier(0.22,1,0.36,1) both' }}
          >
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <MetaItem label="Platform" value={meta.platform} />
              <MetaItem label="Typology" value={meta.typology} className="hidden sm:inline" />
              <MetaItem label="Status" value={meta.status} />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <MetaItem label="Stack" value={meta.stack} />
            </div>
          </div>

          <p
            key={`desc-${project.slug}`}
            className="sw-anim body-5 mt-4 max-w-[480px] text-white [text-shadow:0_1px_10px_rgba(23,54,43,0.5)]"
            style={{ animation: 'sw-rise 0.9s 0.3s cubic-bezier(0.22,1,0.36,1) both' }}
          >
            {DESCRIPTIONS[project.slug]}
          </p>

          <button
            type="button"
            onClick={() => onOpenProject?.(project)}
            className="button-md mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-forest shadow-[0_14px_36px_rgba(23,54,43,0.3)] transition-[transform,background-color] duration-300 ease-base hover:-translate-y-0.5 hover:bg-white active:scale-[0.98]"
          >
            View project
          </button>
        </div>

        {/* Rail: progress + thumbnails */}
        <div className="absolute left-1/2 top-36 z-20 flex -translate-x-1/2 items-center gap-3 md:left-auto md:right-6 md:top-1/2 md:-translate-y-1/2 md:translate-x-0">
          <div className="hidden h-40 w-px overflow-hidden rounded-full bg-forest/20 md:block" aria-hidden="true">
            <div ref={progressFillRef} className="h-full w-full origin-top bg-forest" style={{ transform: 'scaleY(0)' }} />
          </div>
          <div className="flex gap-2 md:flex-col">
            {PROJECT_META.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => selectProject(i)}
                aria-label={`Fly to ${p.title}`}
                aria-current={i === active ? 'true' : undefined}
                className={`relative h-10 w-14 overflow-hidden rounded-lg border transition-[opacity,transform] duration-300 ease-base md:h-11 md:w-16 ${
                  i === active
                    ? 'scale-105 border-white opacity-100 shadow-[0_8px_22px_rgba(23,54,43,0.3)]'
                    : 'border-white/60 opacity-60 hover:opacity-90'
                }`}
              >
                <img src={p.img} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Bottom HUD */}
        <div className="caption-6 pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden items-end justify-between px-6 pb-10 text-forest-700 lg:flex lg:px-12">
          <span>Scroll to fly between islands</span>
          <span>{project.category}</span>
        </div>
      </section>
    </div>
  );
});

export default ShowcaseSection;
