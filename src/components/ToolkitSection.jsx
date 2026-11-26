import { memo } from 'react';
import Reveal from '../utils/Reveal';
import { TOOLKIT } from '../data/journeyContent';

/*
  05 · My toolkit
  An editorial index of the pack instead of skill bars. Each group is
  a row; hovering a row lifts it and lets its tools step forward one
  after another. Particles roll into waves on the right.
*/
const ToolkitSection = memo(function ToolkitSection() {
  return (
    <section id="toolkit-section" data-nav-theme="light" className="relative px-6 py-32 md:px-16 md:py-40">
      <div className="max-w-xl rounded-3xl bg-cream/60 p-6 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Reveal>
          <p className="caption-6 text-forest-500">05 · My toolkit</p>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="heading-3 mt-6 text-forest md:heading-2">What is in the pack</h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="body-7 mt-6 text-forest/80">
            The tools I reach for on every climb, grouped the way I use them.
          </p>
        </Reveal>
      </div>

      <ul className="mt-16 max-w-3xl space-y-3">
        {TOOLKIT.map((group, i) => (
          <Reveal
            as="li"
            key={group.name}
            delay={i * 60}
            className="glass group rounded-2xl p-6 transition-[transform,background-color] duration-500 ease-base hover:-translate-y-1 hover:bg-cream/90"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-baseline md:gap-8">
              <div className="flex items-baseline gap-4 md:w-56 md:shrink-0">
                <span className="caption-6 text-forest-500">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="heading-5 text-forest">{group.name}</h3>
              </div>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item, j) => (
                  <li
                    key={item}
                    className="caption-1 rounded-full border border-forest/15 bg-cream/60 px-3 py-1 text-forest transition-[transform,background-color] duration-300 ease-base group-hover:-translate-y-0.5 group-hover:bg-mint"
                    style={{ transitionDelay: `${j * 40}ms` }}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
});

export default ToolkitSection;
