import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Preloader from '../components/Preloader';
import Cursor from '../components/Cursor';
import SiteNav from '../components/SiteNav';
import HeroSection from '../components/HeroSection';
import AboutSequence from '../components/AboutSequence';
import ExperienceTrail from '../components/ExperienceTrail';
import ToolkitSection from '../components/ToolkitSection';
import DestinationSection from '../components/DestinationSection';
import ShowcaseSection from '../components/ShowcaseSection';
import ChatLauncher from '../components/ChatLauncher';
import WorldFallback from '../three/WorldFallback';
import CanvasBoundary from '../three/CanvasBoundary';
import { hasWebGL } from '../three/device';
import { markWorldReady } from '../three/journey';
import useLenis from '../hooks/useLenis';
import useScrollToGallery from '../hooks/useScrollToGallery';
import useJourneyScroll from '../hooks/useJourneyScroll';

const WorldCanvas = lazy(() => import('../three/WorldCanvas'));

/*
  The journey, in six chapters over one fixed WebGL world:
  01 beginning · 02 about (pinned story card) · 03 selected work
  04 experience · 05 toolkit · 06 destination
*/
export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const galleryRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const webgl = useMemo(hasWebGL, []);

  useLenis(isLoading);
  useScrollToGallery(galleryRef, isLoading);
  useJourneyScroll(!isLoading);

  useEffect(() => {
    if (!webgl) markWorldReady();
  }, [webgl]);

  useEffect(() => {
    document.body.style.overflow = isLoading ? 'hidden' : '';
    if (isLoading) window.scrollTo(0, 0);
  }, [isLoading]);

  const handleLoaded = useCallback(() => setIsLoading(false), []);

  const handleOpenProject = useCallback(
    (project) => {
      if (!project?.slug) return;
      navigate(`/projects/${project.slug}`, { state: { backgroundLocation: location } });
    },
    [navigate, location]
  );

  return (
    <div className="relative text-forest">
      <a href="#main-content" className="skip-link btn-primary">
        Skip to content
      </a>

      {isLoading && <Preloader onComplete={handleLoaded} />}

      {webgl ? (
        <CanvasBoundary fallback={<WorldFallback />}>
          <Suspense fallback={<WorldFallback />}>
            <WorldCanvas />
          </Suspense>
        </CanvasBoundary>
      ) : (
        <WorldFallback />
      )}

      <Cursor />
      <SiteNav visible={!isLoading} />

      <main id="main-content" className="relative z-10">
        <HeroSection isRevealed={!isLoading} />
        <AboutSequence />
        <div id="project-section" ref={galleryRef} className="relative">
          <ShowcaseSection onOpenProject={handleOpenProject} />
        </div>
        <ExperienceTrail />
        <ToolkitSection />
        <DestinationSection />
      </main>

      <ChatLauncher />
    </div>
  );
}
