import { memo, useEffect, useRef } from 'react';
import SplitReveal from '../utils/SplitReveal';
import { loadScrollTrigger, prefersReducedMotion, scrollToTarget, scrollToWorkStop } from '../utils/motion';
import { setNavHidden } from '../three/journey';
import { HERO } from '../data/journeyContent';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { PROJECT_META } from '../data/projectMeta';

/*
  01 · The beginning
  A pinned HUD over the monolith scene. Scrolling pushes the camera
  toward the glowing doorway at the stone's foot: the HUD steps aside,
  the nav bar gives way to a "Keep scrolling" cue, the title dissolves,
  and a flash of teal light carries the camera into the cave. It
  travels the glowing tunnel toward its bright exit, then the frame
  falls to black, handing over to the About story.

  Timeline positions are wrapper progress (0..1). The camera cuts into
  the cave at journey t 0.28, which is progress ~0.34 here, right at
  the flash peak.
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
  { label: 'About', id: 'about-section' },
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
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
            onUpdate: (self) => setNavHidden(self.progress > 0.04 && self.progress < 0.985),
            onLeave: () => setNavHidden(false),
            onLeaveBack: () => setNavHidden(false),
          },
        });
        tl.to('[data-hero-hud]', { opacity: 0, duration: 0.12 }, 0.02)
          .to('[data-hero-sub]', { opacity: 0, yPercent: -30, duration: 0.15 }, 0.04)
          .fromTo('[data-keep]', { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.08 }, 0.12)
          .to('[data-hero-title]', { filter: 'blur(16px)', opacity: 0, scale: 1.12, duration: 0.09 }, 0.25)
          // Through the doorway: a flash of cave light hides the cut.
          .fromTo('[data-hero-flash]', { opacity: 0 }, { opacity: 1, duration: 0.065, ease: 'power2.in' }, 0.27)
          .to('[data-hero-flash]', { opacity: 0, duration: 0.1, ease: 'power2.out' }, 0.355)
          .to('[data-keep]', { opacity: 0, duration: 0.06 }, 0.86)
          .to('[data-hero-black]', { opacity: 1, duration: 0.1 }, 0.9);
      }, rootRef);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
      setNavHidden(false);
    };
  }, []);

  const fade = `transition-[opacity,transform] duration-700 ease-base ${
    isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
  }`;
  const go = (id) => scrollToTarget(document.getElementById(id), 2);

  return (
    <section ref={rootRef} id="hero-section" className="relative" style={{ height: '320vh' }}>
      <header
        data-nav-theme="light"
        className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center"
      >
        {/* ── Top HUD row ── */}
        <div data-hero-hud className="absolute inset-x-0 top-0">
          <div
            className={`caption-6 flex items-start justify-between px-5 pt-5 text-forest-700 md:px-8 md:pt-6 ${fade}`}
            style={{ transitionDelay: '600ms' }}
          >
            <span className="font-semibold text-forest">{HERO.name}</span>

            <span className="hidden max-w-[340px] text-center normal-case leading-relaxed tracking-[0.04em] sm:block">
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
                    className={`flex items-center gap-1.5 uppercase tracking-[0.18em] transition-colors duration-300 ease-base hover:text-forest ${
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
                className="uppercase tracking-[0.18em] text-forest transition-colors duration-300 ease-base hover:text-forest-500"
              >
                Contact
              </button>
            </span>
          </div>
        </div>

        {/* ── Center: title over the stone ── */}
        <h1
          data-hero-title
          className="display-1 text-white [text-shadow:0_4px_28px_rgba(23,54,43,0.45),0_1px_3px_rgba(23,54,43,0.3)]"
        >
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

        <div data-hero-sub className="flex flex-col items-center">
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
            <button
              type="button"
              className="btn-primary shadow-[0_12px_32px_rgba(23,54,43,0.3)]"
              onClick={() => go('project-section')}
            >
              View selected work
            </button>
          </div>
        </div>

        {/* ── Right works rail ── */}
        <div data-hero-hud className="absolute inset-y-0 right-5 hidden items-center lg:flex">
          <div className={`flex flex-col gap-2 ${fade}`} style={{ transitionDelay: '1250ms' }}>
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
        </div>

        {/* ── Bottom corners (the nav bar owns the center) ── */}
        <div data-hero-hud className="absolute inset-x-0 bottom-0">
          <div
            className={`caption-6 flex items-end justify-between px-5 pb-5 text-forest-700 md:px-8 ${fade}`}
            style={{ transitionDelay: '1350ms' }}
          >
            <span className="flex gap-5">
              <a href={`mailto:${email}`} className="uppercase tracking-[0.18em] transition-colors duration-300 ease-base hover:text-forest">
                Email
              </a>
              <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hidden uppercase tracking-[0.18em] transition-colors duration-300 ease-base hover:text-forest sm:inline">
                Phone
              </a>
            </span>
            <span className="hidden items-center gap-2 md:flex" aria-hidden="true">
              <span className="text-base leading-none">↓</span> Scroll to explore
            </span>
          </div>
        </div>

        {/* ── "Keep scrolling" takes the nav bar's place during the push ── */}
        <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center" aria-hidden="true">
          <span
            data-keep
            className="caption-6 flex items-center gap-3 text-white opacity-0 [text-shadow:0_1px_12px_rgba(5,20,18,0.7)]"
          >
            Keep scrolling <span className="text-base leading-none">↓</span>
          </span>
        </div>

        {/* ── The doorway's light, briefly filling the frame ── */}
        <div
          data-hero-flash
          className="pointer-events-none absolute inset-0 z-20 opacity-0"
          style={{ background: 'radial-gradient(circle at 50% 55%, #f2fffc 0%, #9ff6e8 30%, #2bb3a3 70%, #0e5a53 100%)' }}
          aria-hidden="true"
        />

        {/* ── Fall to black, handing over to the About stage ── */}
        <div data-hero-black className="pointer-events-none absolute inset-0 z-30 bg-[#050807] opacity-0" aria-hidden="true" />
      </header>
    </section>
  );
});

export default HeroSection;
