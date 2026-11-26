import { memo, useEffect, useRef } from 'react';
import SplitReveal from '../utils/SplitReveal';
import { loadScrollTrigger, prefersReducedMotion, scrollToTarget, scrollToWorkStop } from '../utils/motion';
import { HERO } from '../data/journeyContent';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { PROJECT_META } from '../data/projectMeta';

/*
  01 · The beginning
  A full HUD over the monolith scene: name top left, a short bio top
  center, chapter links top right, the oversized white title with mono
  meta rows at the center, a works rail on the right edge, and a
  contact bar along the bottom. Content drifts up and fades as the
  camera starts to climb.
*/

const META_ROWS = [
  [
    { label: 'Role', value: 'Flutter developer' },
    { label: 'Platforms', value: 'Android · iOS · Web · WearOS' },
  ],
  [
    { label: 'Experience', value: '2.5+ years' },
    { label: 'Status', value: 'Open to work' },
    { label: 'Base', value: 'Dehradun, IN' },
  ],
];

const NAV_LINKS = [
  { label: 'Selected works', id: 'project-section', dot: true },
  { label: 'Experience', id: 'experience-section' },
  { label: 'About', id: 'journey-section' },
];

const HeroSection = memo(function HeroSection({ isRevealed = true }) {
  const rootRef = useRef(null);
  const { email, phone } = PORTFOLIO_DATA.profile;

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let ctx;
    let cancelled = false;
    loadScrollTrigger().then(({ gsap }) => {
      if (cancelled || !rootRef.current) return;
      ctx = gsap.context(() => {
        gsap.to('[data-hero-content]', {
          yPercent: -20,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom 25%', scrub: true },
        });
        gsap.to('[data-hero-hud]', {
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top top', end: '30% top', scrub: true },
        });
      }, rootRef);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const fade = `transition-[opacity,transform] duration-700 ease-base ${
    isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
  }`;
  const go = (id) => scrollToTarget(document.getElementById(id), 2);

  return (
    <header
      ref={rootRef}
      id="hero-section"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 text-center"
    >
      {/* ── Top HUD row ── */}
      <div
        data-hero-hud
        className={`caption-6 absolute inset-x-0 top-0 flex items-start justify-between px-5 pt-5 text-forest-700 md:px-8 md:pt-6 ${fade}`}
        style={{ transitionDelay: '600ms' }}
      >
        <span className="font-semibold text-forest">{HERO.name}</span>

        <span className="hidden max-w-[340px] text-center normal-case tracking-[0.04em] leading-relaxed sm:block">
          Flutter developer building cross platform apps,
          <br />
          currently based in Dehradun, India.
        </span>

        <span className="flex items-start gap-8">
          <span className="hidden flex-col items-start gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className={`pointer-events-auto flex items-center gap-1.5 uppercase tracking-[0.18em] transition-colors duration-300 ease-base hover:text-forest ${
                  link.dot ? 'text-forest' : 'text-forest-500'
                }`}
              >
                {link.dot && <span className="h-1 w-1 rounded-full bg-forest" aria-hidden="true" />}
                {link.label}
              </button>
            ))}
          </span>
          <button
            type="button"
            onClick={() => go('contact-section')}
            className="pointer-events-auto uppercase tracking-[0.18em] text-forest transition-colors duration-300 ease-base hover:text-forest-500"
          >
            Contact
          </button>
        </span>
      </div>

      {/* ── Center: title over the stone ── */}
      <div data-hero-content className="flex flex-col items-center">
        <h1 className="display-1 text-white [text-shadow:0_4px_28px_rgba(23,54,43,0.45),0_1px_3px_rgba(23,54,43,0.3)]">
          <SplitReveal
            text={HERO.name}
            as="span"
            mode="mount"
            active={isRevealed}
            stagger={0.045}
            duration={1.2}
            delay={0.35}
          />
        </h1>

        <div
          className={`caption-6 mt-5 flex flex-col items-center gap-1.5 text-white [text-shadow:0_1px_10px_rgba(23,54,43,0.5)] ${fade}`}
          style={{ transitionDelay: '950ms' }}
        >
          {META_ROWS.map((row, i) => (
            <span key={i} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
              {row.map((item) => (
                <span key={item.label}>
                  <span className="text-white/70">{item.label}: </span>
                  <span className="font-semibold">{item.value}</span>
                </span>
              ))}
            </span>
          ))}
        </div>

        <div className={`mt-7 ${fade}`} style={{ transitionDelay: '1150ms' }}>
          <button type="button" className="btn-primary shadow-[0_12px_32px_rgba(23,54,43,0.3)]" onClick={() => go('project-section')}>
            View selected work
          </button>
        </div>
      </div>

      {/* ── Right works rail ── */}
      <div
        data-hero-hud
        className={`absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2 lg:flex ${fade}`}
        style={{ transitionDelay: '1250ms' }}
      >
        {PROJECT_META.map((project, i) => (
          <button
            key={project.slug}
            type="button"
            onClick={() => scrollToWorkStop(i, PROJECT_META.length)}
            aria-label={`Fly to ${project.title}`}
            className="group relative h-10 w-14 overflow-hidden rounded-lg border border-white/70 opacity-75 shadow-[0_6px_18px_rgba(23,54,43,0.2)] transition-[opacity,transform] duration-300 ease-base hover:-translate-x-0.5 hover:opacity-100"
          >
            <img src={project.img} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      {/* ── Bottom HUD bar ── */}
      <div
        data-hero-hud
        className={`caption-6 absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-5 pb-5 text-forest-700 md:px-8 ${fade}`}
        style={{ transitionDelay: '1350ms' }}
      >
        <span className="flex gap-5">
          <a href={`mailto:${email}`} className="pointer-events-auto uppercase tracking-[0.18em] transition-colors duration-300 ease-base hover:text-forest">
            Email
          </a>
          <a href={`tel:${phone.replace(/\s+/g, '')}`} className="pointer-events-auto hidden uppercase tracking-[0.18em] transition-colors duration-300 ease-base hover:text-forest sm:inline">
            Phone
          </a>
        </span>

        <span className="hidden sm:inline">
          Available for work <span className="font-semibold text-forest">[ now ]</span>
        </span>

        <span className="flex flex-col items-end gap-2" aria-hidden="true">
          <span>Scroll to begin</span>
          <span
            className="block h-8 w-px self-center bg-forest/50"
            style={{ animation: 'cue-line 2.2s cubic-bezier(0.22,1,0.36,1) infinite' }}
          />
        </span>
      </div>
    </header>
  );
});

export default HeroSection;
