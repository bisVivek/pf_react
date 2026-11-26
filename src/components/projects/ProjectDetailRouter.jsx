import { Suspense } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProjectRouteConfig } from "../../projectDetails/projectRegistry";
import NotFound from "../../pages/NotFound";

/* Skeleton shaped like the case study while its chunk loads. */
const LoadingState = () => (
  <div className="mx-auto flex max-w-4xl animate-pulse flex-col items-center gap-4 px-6 py-24" aria-label="Loading project">
    <span className="h-3 w-32 rounded-full bg-forest/10" />
    <span className="h-16 w-3/4 rounded-2xl bg-forest/10" />
    <span className="h-4 w-2/3 rounded-full bg-forest/10" />
    <span className="mt-8 aspect-video w-full rounded-3xl bg-forest/10" />
  </div>
);

export default function ProjectDetailRouter({ mode = "page" }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const routeConfig = getProjectRouteConfig(slug);

  if (!routeConfig?.Component) return mode === "page" ? <NotFound /> : null;

  const handleClose = () => {
    if (mode === "modal") navigate(-1);
    else navigate(`/?scrollTo=project-${routeConfig.id}`);
  };

  const ProjectComponent = routeConfig.Component;

  return (
    <Suspense fallback={<LoadingState />}>
      <ProjectComponent mode={mode} onClose={handleClose} />
    </Suspense>
  );
}
