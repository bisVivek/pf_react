import { Link } from 'react-router-dom';
import WorldFallback from '../three/WorldFallback';

/* Branded 404: a trail that does not exist, with a way back to base camp. */
export default function NotFound() {
  return (
    <main className="relative min-h-[100svh] text-forest">
      <WorldFallback />
      <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
        <p className="caption-6 text-forest-500">Error 404 · Off the map</p>
        <h1 className="heading-2 mt-6 max-w-[680px] md:heading-1">This trail does not exist.</h1>
        <p className="body-7 mt-6 max-w-[560px] text-forest/80">
          The page you are looking for was moved or never built. Head back to base camp and start the climb again.
        </p>
        <Link to="/" className="btn-primary mt-8">
          Back to base camp
        </Link>
      </div>
    </main>
  );
}
