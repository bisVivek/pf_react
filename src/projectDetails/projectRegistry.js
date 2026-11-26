import { lazy } from "react";
import { PROJECT_META_BY_SLUG } from "../data/projectMeta";

const PROJECT_DETAIL_COMPONENTS = {
  zofanso: lazy(() => import("./ZofansoDetail")),
  erizo: lazy(() => import("./ErizoDetail")),
  padelmagic: lazy(() => import("./PadelMagicDetail")),
  "shift-fiji": lazy(() => import("./ShiftFijiDetail")),
};

export function getProjectRouteConfig(slug) {
  const metadata = PROJECT_META_BY_SLUG[slug];
  if (!metadata) return null;

  return {
    ...metadata,
    Component: PROJECT_DETAIL_COMPONENTS[slug],
  };
}
