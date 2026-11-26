import { useEffect } from 'react';
import { CHAPTERS, journey, requestFrame, setChapter, setCovered } from '../three/journey';
import { loadScrollTrigger } from '../utils/motion';

/*
  Maps page scroll onto the journey: one ScrollTrigger per chapter
  writes a continuous position (journey.t) that the camera rig and
  particles read every frame, and reports the active chapter to the
  navigation. Chapters meet at the viewport center, so t is continuous.
*/
export default function useJourneyScroll(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    const triggers = [];

    loadScrollTrigger().then(({ ScrollTrigger }) => {
      if (cancelled) return;

      CHAPTERS.forEach((chapter, i) => {
        const el = document.getElementById(chapter.elementId);
        if (!el) return;
        const last = i === CHAPTERS.length - 1;
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: i === 0 ? 'top top' : 'top center',
            end: last ? 'bottom bottom' : 'bottom center',
            onUpdate: (self) => {
              if (!self.isActive) return;
              journey.t = i + self.progress;
              requestFrame();
            },
            onToggle: (self) => {
              if (self.isActive) setChapter(i);
            },
          })
        );
      });

      // The About story is opaque while pinned: pause WebGL behind it.
      const about = document.getElementById('about-section');
      if (about) {
        triggers.push(
          ScrollTrigger.create({
            trigger: about,
            start: 'top top',
            end: 'bottom bottom',
            onToggle: (self) => setCovered(self.isActive),
          })
        );
      }

      ScrollTrigger.refresh();
    });

    const onLoad = () => loadScrollTrigger().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    window.addEventListener('load', onLoad);

    return () => {
      cancelled = true;
      window.removeEventListener('load', onLoad);
      triggers.forEach((t) => t.kill());
      setCovered(false);
    };
  }, [enabled]);
}
