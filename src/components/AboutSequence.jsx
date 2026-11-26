import { Fragment, memo, useEffect, useRef } from 'react';
import { loadScrollTrigger, prefersReducedMotion } from '../utils/motion';
import { ABOUT_FLOW, WORK_INTRO } from '../data/journeyContent';
import { PROJECT_META_BY_SLUG } from '../data/projectMeta';

/*
  02 · About → into Selected work
  One pinned stage, one scrubbed timeline:

    A  a grainy cream panel rises out of the dark; its text comes into focus
    B  the story reads in, word by word, tiles popping in between the words
    C  the panel shrinks into a tilted card and recedes into the void
    D  the card flips over to its dark back
    E  the back zooms until it fills the screen: the work heading
    F  a cream wedge sweeps up diagonally; where it crosses the heading,
       the heading flips from light to dark (a second copy, clipped)

  The world canvas is paused while this stage covers it.
*/

const STAGE_BG = '#050807';
const BACK_BG = '#0b1311';

/* Miniature of the mountain world for the large tile beside "I'm". */
function MiniWorld() {
  return (
    <svg viewBox="0 0 160 90" className="h-full w-full" aria-hidden="true">
      <rect width="160" height="90" fill="#dcebe2" />
      <rect y="0" width="160" height="34" fill="#a9dbd0" />
      <path d="M0 40 C40 30 70 42 160 34 L160 54 L0 54 Z" fill="#c9e2d6" />
      <rect y="54" width="160" height="36" fill="#8ecabe" />
      <path d="M66 58 L72 18 Q80 6 88 18 L94 58 Z" fill="#c6bfae" />
      <path d="M56 58 L60 40 Q64 34 68 40 L70 58 Z" fill="#b7af9d" />
      <ellipse cx="80" cy="59" rx="34" ry="5" fill="#9fd36b" />
      <circle cx="64" cy="57" r="4.5" fill="#8cc35d" />
      <circle cx="98" cy="57" r="5" fill="#8cc35d" />
      <circle cx="98" cy="53" r="1.4" fill="#e0684f" />
      <path d="M78 66 Q80 70 82 66" stroke="#6aa392" strokeWidth="1.4" fill="none" opacity="0.6" />
    </svg>
  );
}

function Tile({ piece }) {
  if (piece.tile === 'world') {
    return (
      <span
        data-flow-item
        data-tile
        className="mx-3 inline-block h-[2.4em] w-[4.2em] overflow-hidden rounded-[0.4em] align-middle shadow-[0_18px_40px_rgba(5,8,7,0.25)]"
      >
        <MiniWorld />
      </span>
    );
  }
  const project = PROJECT_META_BY_SLUG[piece.tile];
  return (
    <span
      data-flow-item
      data-tile
      className="mx-2 inline-block h-[0.95em] w-[1.6em] overflow-hidden rounded-[0.22em] align-middle shadow-[0_10px_24px_rgba(5,8,7,0.22)]"
    >
      <img src={project?.img} alt="" loading="lazy" className="h-full w-full object-cover" />
    </span>
  );
}

function Flow() {
  return (
    <div data-flow-text className="mx-auto flex h-full max-w-6xl flex-col items-center justify-center px-6 text-center text-forest">
      <p className="text-2xl leading-snug md:text-4xl">
        {ABOUT_FLOW.intro.split(' ').map((word, i) => (
          <Fragment key={`i${i}`}>
            <span data-flow-item data-word className="inline-block">
              {word}
            </span>{' '}
          </Fragment>
        ))}
        <Tile piece={ABOUT_FLOW.pieces[0]} />
      </p>
      <p className="mt-6 text-3xl leading-[1.35] tracking-tight md:text-5xl lg:text-6xl">
        {ABOUT_FLOW.pieces.slice(1).map((piece, pi) =>
          piece.text ? (
            <Fragment key={`p${pi}`}>
              {piece.text.split(' ').map((word, wi) => (
                <Fragment key={`w${pi}-${wi}`}>
                  <span data-flow-item data-word className="inline-block">
                    {word}
                  </span>{' '}
                </Fragment>
              ))}
            </Fragment>
          ) : (
            <Tile key={`t${pi}`} piece={piece} />
          )
        )}
      </p>
    </div>
  );
}

/* Shared layout for the work heading: the dark back face and the cream wedge. */
function IntroLayout({ onCream }) {
  return (
    <div className="absolute inset-0">
      <p className={`caption-6 absolute left-6 top-24 md:left-[6vw] ${onCream ? 'text-forest-500' : 'text-white/55'}`}>
        {WORK_INTRO.label}
      </p>
      <div className="absolute bottom-[26vh] right-6 max-w-[90vw] text-right md:right-[6vw]">
        <h2
          className={`text-6xl font-semibold leading-none tracking-[-0.05em] sm:text-8xl lg:text-9xl ${
            onCream ? 'text-forest' : 'text-cream'
          }`}
        >
          {WORK_INTRO.heading}
        </h2>
        <p className={`body-7 mt-6 ${onCream ? 'text-forest/70' : 'text-cream/65'}`}>{WORK_INTRO.sub}</p>
      </div>
    </div>
  );
}

const AboutSequence = memo(function AboutSequence() {
  const wrapRef = useRef(null);
  const reduce = prefersReducedMotion();

  useEffect(() => {
    if (reduce) return undefined;
    let ctx;
    let cancelled = false;

    loadScrollTrigger().then(({ gsap }) => {
      if (cancelled || !wrapRef.current) return;
      ctx = gsap.context(() => {
        const card = '[data-card]';
        const items = wrapRef.current.querySelectorAll('[data-flow-item]');

        gsap.set(card, { yPercent: 100, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, borderRadius: 0, transformPerspective: 1600 });
        gsap.set('[data-flow-text]', { filter: 'blur(14px)', opacity: 0.45 });
        gsap.set('[data-word]', { opacity: 0.22 });
        gsap.set('[data-tile]', { scale: 0.4, opacity: 0 });
        gsap.set('[data-wedge]', { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)' });

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: wrapRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        });

        // A · rise and focus
        tl.to(card, { yPercent: 0, duration: 1.2, ease: 'power3.out' }, 0)
          .to('[data-flow-text]', { filter: 'blur(0px)', opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.45)
          // B · read in
          .to(items, { opacity: 1, scale: 1, duration: 0.3, stagger: 2.1 / Math.max(items.length, 1), ease: 'power2.out' }, 1.3)
          // C · shrink into a card, then recede and tilt
          .to(card, { scale: 0.74, rotateZ: -3.5, rotateX: 8, borderRadius: 32, duration: 1.0, ease: 'power2.inOut' }, 3.7)
          .to(card, { scale: 0.5, rotateY: -30, rotateX: 24, rotateZ: -10, xPercent: 4, duration: 1.0, ease: 'power2.inOut' }, 4.7)
          // D · flip to the dark back
          .to(card, { rotateY: -180, rotateX: 6, rotateZ: -4, scale: 0.56, xPercent: 0, duration: 1.4, ease: 'power2.inOut' }, 5.7)
          // E · the back fills the screen
          .to(card, { rotateX: 0, rotateZ: 0, scale: 1, borderRadius: 0, duration: 1.0, ease: 'power2.inOut' }, 7.1)
          // F · diagonal wedge wipe
          .to('[data-wedge]', { clipPath: 'polygon(0% 100%, 78% 22%, 78% 100%, 0% 100%)', duration: 0.6, ease: 'power2.in' }, 8.5)
          .to('[data-wedge]', { clipPath: 'polygon(0% 40%, 100% 0%, 100% 100%, 0% 100%)', duration: 0.4 }, 9.1)
          .to('[data-wedge]', { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 0.3, ease: 'power2.out' }, 9.5)
          .to({}, { duration: 0.3 }, 9.8);
      }, wrapRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reduce]);

  if (reduce) {
    return (
      <section id="about-section" className="relative z-10">
        <div data-nav-theme="light" className="grain relative bg-cream py-32">
          <Flow />
        </div>
        <div data-nav-theme="light" className="grain relative h-[100svh] bg-cream">
          <IntroLayout onCream />
        </div>
      </section>
    );
  }

  return (
    <section id="about-section" ref={wrapRef} className="relative z-10" style={{ height: '620vh' }}>
      <div
        data-nav-theme="dark"
        className="sticky top-0 h-[100svh] w-full overflow-hidden"
        style={{ background: STAGE_BG, perspective: '1600px' }}
      >
        {/* The card: cream story on the front, dark work heading on the back */}
        <div data-card className="absolute inset-0 will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
          <div
            data-nav-theme="light"
            className="grain absolute inset-0 overflow-hidden rounded-[inherit] bg-cream shadow-[0_40px_120px_rgba(0,0,0,0.55)]"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            <Flow />
          </div>
          <div
            data-nav-theme="dark"
            className="grain grain-dark absolute inset-0 overflow-hidden rounded-[inherit]"
            style={{
              background: BACK_BG,
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <IntroLayout />
          </div>
        </div>

        {/* Diagonal cream wedge with a dark copy of the heading inside it */}
        <div data-wedge data-nav-theme="light" className="grain absolute inset-0 z-20 bg-cream">
          <IntroLayout onCream />
        </div>
      </div>
    </section>
  );
});

export default AboutSequence;
