import * as THREE from 'three';
import { fbm } from './world/geometry';

/*
  Shared layout for the sky stage where particle formations play out,
  plus the floating project archipelago. Particles, the experience
  trail and the camera rig all read from here so they stay aligned.
*/

export function formationFrame(tier) {
  const compact = tier === 'low';
  return {
    compact,
    center: compact ? new THREE.Vector3(0.4, 13.8, -6) : new THREE.Vector3(4.4, 13.8, -5),
    width: compact ? 9 : 11,
    geoCenter: compact ? new THREE.Vector3(0.4, 14.2, -6) : new THREE.Vector3(4.8, 13.6, -5),
    geoRadius: compact ? 2.5 : 3.4,
  };
}

export const RIDGE_Z = [-2.2, -0.6, 0.9];

const gauss = (x, mean, width) => Math.exp(-(((x - mean) / width) ** 2));

export function ridgeHeight(x, layer) {
  const jag = fbm(x * 0.9 + layer * 10, 0.3, 0.7, 3) * 0.55;
  if (layer === 0) return 5.0 * gauss(x, 0.6, 1.9) + 3.4 * gauss(x, -3.4, 1.5) + 2.9 * gauss(x, 4.2, 1.4) + 0.6 + jag;
  if (layer === 1) return 3.3 * gauss(x, -1.6, 1.6) + 2.7 * gauss(x, 2.6, 1.3) + 0.5 + jag;
  return 2.0 * gauss(x, -4.6, 1.8) + 1.7 * gauss(x, 0.4, 1.7) + 2.1 * gauss(x, 5.0, 1.5) + 0.4 + jag;
}

/** Maps a world offset along the ridge to the ridgeHeight() domain. */
export const ridgeScale = (width) => 16 / (width * 1.35);

/* ── Project archipelago ───────────────────────────────────── */
/* Aligned with the DOM: the pinned span of the work wrapper maps to
   t = 2.1 .. 2.9, and project i owns a quarter of it, so each camera
   stop sits at the center of its quarter. */
export const WORK_T = [2.2, 2.4, 2.6, 2.8];

export function workStops(tier) {
  const compact = tier === 'low';
  const islandRadius = 17;
  const cameraRadius = compact ? 38 : 28;
  const cameraHeight = compact ? 17.8 : 15.6;
  // Angles keep the ring on the far side of the monolith, so the hero sky stays open.
  return [110, 160, 210, 255].map((deg, i) => {
    const a = THREE.MathUtils.degToRad(deg);
    const island = new THREE.Vector3(Math.sin(a) * islandRadius, 14.5, Math.cos(a) * islandRadius);
    return {
      t: WORK_T[i],
      island,
      camera: new THREE.Vector3(Math.sin(a) * cameraRadius, cameraHeight, Math.cos(a) * cameraRadius),
      look: island.clone().add(new THREE.Vector3(0, compact ? 0.2 : 1.0, 0)),
      facing: Math.atan2(Math.sin(a), Math.cos(a)),
    };
  });
}
