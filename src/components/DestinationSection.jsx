import { memo } from 'react';
import Reveal from '../utils/Reveal';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { DESTINATION } from '../data/journeyContent';
import { scrollToTarget } from '../utils/motion';

/*
  06 · The destination
  The camera descends through the clouds and pulls back to the whole
  world. Contact sits in the open sky; the landscape gets the rest.
*/
const DestinationSection = memo(function DestinationSection() {
  const { email, phone, location, socials, resumeUrl } = PORTFOLIO_DATA.profile;
  const links = [
    socials.github && { label: 'GitHub', href: socials.github },
    socials.linkedin && { label: 'LinkedIn', href: socials.linkedin },
    resumeUrl && { label: 'Resume', href: resumeUrl, download: true },
  ].filter(Boolean);

  return (
    <section id="contact-section" data-nav-theme="light" className="relative flex min-h-[160vh] flex-col px-6 pb-32 pt-32 md:px-16 md:pt-40">
      <div className="max-w-[680px] rounded-3xl bg-cream/70 p-6 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Reveal>
          <p className="caption-6 text-forest-500">06 · The destination</p>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="heading-2 mt-6 text-forest md:heading-1">
            {DESTINATION.headingLines[0]}
            <br />
            {DESTINATION.headingLines[1]}
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="body-7 mt-6 text-forest/80">{DESTINATION.body}</p>
        </Reveal>

        <Reveal delay={240} className="mt-8 flex flex-wrap items-center gap-3">
          <a className="btn-primary" href={`mailto:${email}`}>
            Email me about your app
          </a>
          <a className="btn-ghost" href={`tel:${phone.replace(/\s+/g, '')}`}>
            Call {phone}
          </a>
        </Reveal>

        <Reveal delay={320} className="mt-10">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="caption-6 text-forest-500">Email</dt>
              <dd className="body-2 mt-1 break-all">
                <a className="text-forest underline decoration-forest/30 underline-offset-4 transition-colors duration-300 ease-base hover:decoration-forest" href={`mailto:${email}`}>
                  {email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="caption-6 text-forest-500">Based in</dt>
              <dd className="body-2 mt-1 text-forest">{location}</dd>
            </div>
          </dl>
          {links.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    className="button-sm inline-flex rounded-full border border-forest/20 bg-cream/60 px-3 py-2 text-forest backdrop-blur-sm transition-[transform,background-color] duration-300 ease-base hover:-translate-y-0.5 hover:bg-cream"
                    href={link.href}
                    {...(link.download ? { download: true } : { target: '_blank', rel: 'noreferrer' })}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>

      <div className="flex-1" />

      <footer className="glass flex flex-col gap-3 rounded-2xl px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="caption-2 text-forest/80">© {new Date().getFullYear()} {PORTFOLIO_DATA.profile.name}</span>
        <span className="caption-2 text-forest/60">Built with React, Three.js and GSAP</span>
        <button
          type="button"
          className="button-sm self-start rounded-full px-3 py-1 text-forest transition-colors duration-300 ease-base hover:bg-cream sm:self-auto"
          onClick={() => scrollToTarget(0, 2.4)}
        >
          Back to the beginning ↑
        </button>
      </footer>
    </section>
  );
});

export default DestinationSection;
