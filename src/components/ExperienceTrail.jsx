import { memo, useEffect, useId, useRef, useState } from 'react';
import Reveal from '../utils/Reveal';
import CountUp from '../utils/CountUp';
import { loadScrollTrigger, prefersReducedMotion } from '../utils/motion';
import { CAMPS, STATS } from '../data/journeyContent';

/*
  03 · The experience
  A climbing trail: the path draws itself as you scroll (scaleY on a
  single line, transform only) and each camp marker lights up when
  the trail reaches it. Particles behind form layered ridgelines.
*/

function Camp({ camp, index }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const hasDetails = camp.details.length > 0;

  return (
    <li className="relative pb-16 pl-12 last:pb-0 md:pl-20" data-camp>
      {/* Marker */}
      <span
        data-camp-marker
        className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-forest/30 bg-cream transition-[transform,background-color] duration-500 ease-base md:left-2"
        aria-hidden="true"
      >
        <span className="h-2 w-2 rounded-full bg-forest/40 transition-colors duration-500 ease-base" data-camp-dot />
      </span>

      <Reveal delay={index * 60}>
        <p className="caption-6 text-forest-500">
          ▲ {camp.elevation} · {camp.marker}
        </p>
        <article className="glass group mt-4 rounded-3xl p-6 transition-[transform,background-color] duration-500 ease-base hover:-translate-y-1 hover:bg-cream/90 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="heading-5 text-forest">{camp.role}</h3>
            <span className="caption-6 text-forest-500">{camp.period}</span>
          </div>
          <p className="body-5 mt-1 text-forest-700">{camp.org}</p>
          <p className="body-3 mt-4 text-forest/80">{camp.summary}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="caption-1 rounded-full bg-mint px-3 py-1 text-forest">{camp.highlight}</span>
            {hasDetails && (
              <button
                type="button"
                className="button-sm rounded-full border border-forest/20 px-3 py-1 text-forest transition-[background-color,transform] duration-300 ease-base hover:bg-cream active:scale-[0.98]"
                aria-expanded={open}
                aria-controls={detailsId}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? 'Hide details' : 'Show details'}
              </button>
            )}
          </div>

          {hasDetails && (
            <ul
              id={detailsId}
              hidden={!open}
              className="mt-6 space-y-3 transition-opacity duration-500 ease-base"
            >
              {camp.details.map((detail) => (
                <li key={detail} className="body-6 flex gap-3 text-forest/80">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-turquoise-600" aria-hidden="true" />
                  {detail}
                </li>
              ))}
            </ul>
          )}
        </article>
      </Reveal>
    </li>
  );
}

const ExperienceTrail = memo(function ExperienceTrail() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const light = (li, on) => {
      const marker = li.querySelector('[data-camp-marker]');
      const dot = li.querySelector('[data-camp-dot]');
      marker?.classList.toggle('scale-110', on);
      marker?.classList.toggle('bg-forest', on);
      dot?.classList.toggle('bg-cream', on);
    };

    if (prefersReducedMotion()) {
      root.querySelectorAll('[data-camp]').forEach((li) => light(li, true));
      const line = root.querySelector('[data-trail-progress]');
      if (line) line.style.transform = 'scaleY(1)';
      return undefined;
    }

    let ctx;
    let cancelled = false;
    loadScrollTrigger().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-trail-progress]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '[data-trail]', start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
          }
        );
        root.querySelectorAll('[data-camp]').forEach((li) => {
          ScrollTrigger.create({
            trigger: li,
            start: 'top 60%',
            onEnter: () => light(li, true),
            onLeaveBack: () => light(li, false),
          });
        });
      }, root);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={rootRef} id="experience-section" data-nav-theme="light" className="relative px-6 py-32 md:px-16 md:py-40">
      <div className="max-w-xl rounded-3xl bg-cream/60 p-6 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Reveal>
          <p className="caption-6 text-forest-500">04 · The experience</p>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="heading-3 mt-6 text-forest md:heading-2">The trail so far</h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="body-7 mt-6 text-forest/80">
            From base camp to the role I am climbing in today. Open a camp to see the route.
          </p>
        </Reveal>
      </div>

      <ul className="mt-12 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((stat, i) => (
          <Reveal as="li" key={stat.label} delay={i * 80} className="glass rounded-2xl p-6">
            <CountUp
              value={stat.value}
              decimals={stat.decimals ?? 0}
              suffix={stat.suffix ?? ''}
              className="heading-3 block tabular-nums text-forest"
            />
            <span className="caption-2 mt-2 block text-forest/70">{stat.label}</span>
          </Reveal>
        ))}
      </ul>

      <ol data-trail className="relative mt-16 max-w-2xl">
        <span className="absolute bottom-0 left-4 top-1 w-px bg-forest/15 md:left-6" aria-hidden="true" />
        <span
          data-trail-progress
          className="absolute bottom-0 left-4 top-1 w-px origin-top bg-forest md:left-6"
          style={{ transform: 'scaleY(0)' }}
          aria-hidden="true"
        />
        {CAMPS.map((camp, i) => (
          <Camp key={camp.marker} camp={camp} index={i} />
        ))}
      </ol>
    </section>
  );
});

export default ExperienceTrail;
