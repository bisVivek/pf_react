import { Gsap } from "../../utils/gsapAnimate";

/*
  Project case study: one destination on the journey.
  Store and repository links render only when a real URL is set
  (placeholder "#" values are hidden so there are no dead links).
*/

const isRealLink = (href) => typeof href === "string" && href.length > 1 && href !== "#";

const ease = [0.22, 1, 0.36, 1];

const SectionLabel = ({ children }) => (
  <h2 className="caption-6 mb-6 text-forest-500">{children}</h2>
);

export default function ProjectCaseLayout({
  project,
  onClose,
  closeLabel = "Back to the journey",
  preFeatureSection,
  mode,
}) {
  const live = isRealLink(project.links?.live) ? project.links.live : null;
  const repo = isRealLink(project.links?.repo) ? project.links.repo : null;

  return (
    <div className={`bg-cream font-sans text-forest overflow-x-hidden ${mode === "page" ? "min-h-screen" : "h-full flex flex-col"}`}>
      {/* Sticky header */}
      <div className="sticky top-0 z-40 border-b border-forest/10 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <span className="caption-6 text-forest-500">{project.category}</span>
            {project.year && <span className="caption-6 text-forest-300">{project.year}</span>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="button-sm inline-flex items-center gap-2 rounded-full border border-forest/15 bg-cream px-4 py-2 text-forest transition-[transform,background-color] duration-300 ease-base hover:-translate-y-0.5 hover:bg-mint active:scale-[0.98]"
          >
            ← {mode === "modal" ? "Close" : closeLabel}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Hero */}
        <section className="mx-auto flex max-w-4xl flex-col items-center px-6 pb-12 pt-16 text-center md:px-10 md:pt-20">
          <p className="caption-6 mb-4 text-forest-500">Destination · Case study</p>

          <Gsap.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="text-5xl font-bold uppercase tracking-tight text-forest md:text-7xl lg:text-8xl"
          >
            {project.title}
          </Gsap.h1>

          <Gsap.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease }}
            className="body-7 mx-auto mt-6 max-w-[680px] text-forest/75"
          >
            {project.tagline}
          </Gsap.p>

          {(live || repo) && (
            <Gsap.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease }}
              className="mt-10 flex flex-wrap justify-center gap-3"
            >
              {live && (
                <a href={live} target="_blank" rel="noreferrer" className="btn-primary">
                  View in the store
                </a>
              )}
              {repo && (
                <a href={repo} target="_blank" rel="noreferrer" className="btn-ghost">
                  View the repository
                </a>
              )}
            </Gsap.div>
          )}
        </section>

        {/* Cover */}
        {project.heroImg && (
          <section className="px-6 pb-16 md:px-10">
            <Gsap.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease }}
              className="mx-auto max-w-5xl rounded-3xl border border-forest/10 bg-mint-100 p-2"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
                <img
                  src={project.heroImg}
                  sizes="(max-width: 768px) 100vw, 1152px"
                  alt={`${project.title} preview`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </Gsap.div>
          </section>
        )}

        <section className="mx-auto max-w-5xl px-6 pb-24 md:px-10">
          {preFeatureSection}

          <div className="mt-16 grid gap-12 md:grid-cols-2 lg:gap-20">
            {project.features?.length > 0 && (
              <div>
                <SectionLabel>Key features</SectionLabel>
                <ul className="space-y-4">
                  {project.features.map((feature) => (
                    <li key={feature} className="body-3 flex gap-4 text-forest/85">
                      <span className="mt-2 block h-1.5 w-1.5 shrink-0 rounded-full bg-turquoise-600" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.impact?.length > 0 && (
              <div>
                <SectionLabel>Outcome and impact</SectionLabel>
                <ul className="space-y-4">
                  {project.impact.map((item) => (
                    <li key={item} className="body-3 flex gap-4 text-forest/85">
                      <span className="mt-2 block h-1.5 w-1.5 shrink-0 rounded-full bg-sage-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {project.stack?.length > 0 && (
            <div className="mt-16">
              <SectionLabel>Tech stack</SectionLabel>
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <li key={item} className="caption-1 rounded-full border border-forest/15 bg-mint-100 px-3 py-1 text-forest">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
