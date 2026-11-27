import * as THREE from 'three';

/*
  The glowing cave behind the monolith's doorway. It is built well
  below the water plane, so it can never be seen from the open world:
  the camera reaches it through a light flash (a cut) while pushing
  into the doorway, travels the tunnel toward its bright exit, and
  cuts back out under the black handover to the About story.
*/

export const CAVE_ORIGIN = new THREE.Vector3(0, -60, 0);

const POINTS = [
  [0, 0, 10],
  [0.7, 0.3, 5],
  [-0.9, -0.2, 0],
  [0.6, 0.1, -5],
  [-0.4, 0.5, -10],
  [0, 0.8, -15],
];

export const caveCurve = new THREE.CatmullRomCurve3(
  POINTS.map((p) => new THREE.Vector3(...p).add(CAVE_ORIGIN)),
  false,
  'centripetal'
);

const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Tunnel radius along its length: a narrow mouth, a wide chamber, a tighter exit. */
export const caveRadius = (u) => 2.5 + 1.2 * smooth(0, 0.35, u) - 0.6 * smooth(0.72, 1, u);

/* Journey positions where the camera cuts into and out of the cave. */
export const CAVE_CUT_IN = 0.28;
export const CAVE_CUT_OUT = 0.83;

/** Camera keys inside the tunnel, always centered on the curve so the walls never clip. */
export function caveCameraKeys() {
  const stops = [
    { t: CAVE_CUT_IN, u: 0.03 },
    { t: 0.4, u: 0.24 },
    { t: 0.53, u: 0.48 },
    { t: 0.66, u: 0.7 },
    { t: 0.8, u: 0.9 },
  ];
  return stops.map(({ t, u }) => {
    const pos = caveCurve.getPointAt(u);
    pos.y += 0.1;
    const look = caveCurve.getPointAt(Math.min(0.995, u + 0.16));
    look.y += 0.15;
    return { t, pos: pos.toArray(), look: look.toArray() };
  });
}
