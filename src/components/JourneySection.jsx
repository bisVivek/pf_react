import { memo } from 'react';
import Reveal from '../utils/Reveal';
import WordReveal from '../utils/WordReveal';
import CountUp from '../utils/CountUp';
import { STATS, STORY } from '../data/journeyContent';

/*
  02 · The journey
  The camera has climbed above the cloud sea; particles flow into a
  dotted landscape on the right. Story and numbers sit on the left,
  then the tagline reveals word by word.
*/
const JourneySection = memo(function JourneySection() {
  return (
    <section id="journey-section" className="relative px-6 pb-24 pt-32 md:px-16 md:pt-40">
      <div className="max-w-xl rounded-3xl bg-cream/60 p-6 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Reveal>
          <p className="caption-6 text-forest-500">02 · The journey</p>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="heading-3 mt-6 text-forest md:heading-2">
            {STORY.headingLines[0]}
            <br />
            {STORY.headingLines[1]}
          </h2>
        </Reveal>
        {STORY.paragraphs.map((paragraph, i) => (
          <Reveal key={i} delay={160 + i * 80}>
            <p className="body-7 mt-6 text-forest/80">{paragraph}</p>
          </Reveal>
        ))}
      </div>

      <ul className="mt-16 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((stat, i) => (
          <Reveal as="li" key={stat.label} delay={i * 80} className="glass rounded-2xl p-6">
            <CountUp
              value={stat.value}
              decimals={stat.decimals ?? 0}
              suffix={stat.suffix ?? ''}
              className="heading-3 block text-forest tabular-nums"
            />
            <span className="caption-2 mt-2 block text-forest/70">{stat.label}</span>
          </Reveal>
        ))}
      </ul>

      <div className="mt-40 max-w-[680px] pb-24 md:mt-64">
        <p className="caption-6 mb-6 text-forest-500">What I aim for</p>
        <WordReveal text={STORY.tagline} as="p" className="heading-3 text-forest md:heading-1" />
      </div>
    </section>
  );
});

export default JourneySection;
