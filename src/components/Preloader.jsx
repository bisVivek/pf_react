import { useEffect, useRef, useState } from 'react';
import { journey, startIntro } from '../three/journey';
import { prefersReducedMotion } from '../utils/motion';

/*
  Minimal intro. The counter climbs while the 3D world builds and only
  reaches 100 once the first frame has actually rendered (or after a
  safety timeout). Then the cream veil lifts while the camera starts
  its dolly out of the mist toward the peak.
*/
const MIN_MS = 1500;
const TIMEOUT_MS = 7000;
const EXIT_MS = 900;

export default function Preloader({ onComplete }) {
  const countRef = useRef(null);
  const barRef = useRef(null);
  const completeRef = useRef(onComplete);
  const [exiting, setExiting] = useState(false);

  completeRef.current = onComplete;

  useEffect(() => {
    const reduce = prefersReducedMotion();
    const start = performance.now();
    let shown = 0;
    let raf = 0;
    let exitTimer = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const ready = journey.worldReady || elapsed > TIMEOUT_MS;
      const canFinish = ready && elapsed > (reduce ? 300 : MIN_MS);
      const ceiling = ready ? 100 : 86;
      shown += (ceiling - shown) * (canFinish ? 0.14 : 0.035);
      if (canFinish && shown > 99.4) shown = 100;

      if (countRef.current) countRef.current.textContent = String(Math.floor(shown)).padStart(3, '0');
      if (barRef.current) barRef.current.style.transform = `scaleX(${(shown / 100).toFixed(3)})`;

      if (shown >= 100) {
        setExiting(true);
        startIntro();
        exitTimer = window.setTimeout(() => completeRef.current?.(), reduce ? 200 : EXIT_MS);
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading the mountain world"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-cream px-6 py-8 text-forest transition-opacity duration-[900ms] ease-base ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="caption-6 flex w-full justify-between text-forest-500">
        <span>Vivek Bisht</span>
        <span>Flutter developer</span>
      </div>

      <div className="flex flex-col items-center">
        <span ref={countRef} className="text-7xl font-light tabular-nums tracking-tight sm:text-8xl">
          000
        </span>
        <span className="mt-8 block h-px w-48 overflow-hidden bg-forest/15">
          <span ref={barRef} className="block h-full w-full origin-left bg-forest" style={{ transform: 'scaleX(0)' }} />
        </span>
      </div>

      <p className="caption-6 text-forest-500">Preparing the ascent</p>
    </div>
  );
}
