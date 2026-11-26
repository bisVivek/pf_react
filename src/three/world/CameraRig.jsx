import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { journey, piecewise } from '../journey';
import { atmo, updateAtmosphere } from '../atmosphere';
import { workStops } from '../formation';

/*
  Scroll linked cinematic camera. Keyframes are tagged with a journey
  position (t); a Catmull-Rom spline joins them, so flights between
  chapters follow curved paths: rising off the water, arcing around
  the monolith, swinging through the project archipelago, and
  descending into golden hour. The rig also:
  - tracks scroll speed (journey.velocity) for the whole scene,
  - breathes the lens: slightly wider in fast flight,
  - banks into lateral turns,
  - adds idle drift and cursor parallax,
  - drives the atmosphere, fog and background each frame.
  Runs at useFrame priority -2 so everything else reads fresh values.
*/

const INTRO_POS = new THREE.Vector3(0, 3.2, 38);
const INTRO_LOOK = new THREE.Vector3(0, 4.6, 0);
const INTRO_MS = 3600;

const FOG_START = { near: 1, far: 16 };
const FOG_END = { near: 14, far: 92 };

export default function CameraRig({ tier, animate = true }) {
  const { camera, scene } = useThree();
  const state = useRef({ t: 0, lastT: 0, mx: 0, my: 0, fov: 0, bank: 0, prevX: 0, prevZ: 0 });
  const scratch = useMemo(
    () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), lookNow: new THREE.Vector3() }),
    []
  );

  const path = useMemo(() => {
    const compact = tier === 'low';
    const sx = compact ? 0.4 : 1;
    const lx = compact ? 0.3 : 1;
    const stops = workStops(tier);

    const first = stops[0];

    /* [t, position, look] — chapters start at whole numbers. */
    const keys = [
      { t: 0.0, pos: [0, 2.3, 19.5], look: [0, 4.4, 0] }, //            01 at the water, facing the stone
      { t: 0.72, pos: [0, 3.6, 8.2], look: [0, 5.6, 0] }, //            push in toward the stone, then black
      { t: 1.0, pos: [0, 4.4, 6.4], look: [0, 6.0, 0] }, //             02 about: canvas hidden behind the story
      {
        t: 1.95, //                                                    arrive at the first island while hidden
        pos: first.camera.clone().add(new THREE.Vector3(0, 0.6, 0)).toArray(),
        look: first.look.toArray(),
      },
      ...stops.map((s) => ({ t: s.t, pos: s.camera.toArray(), look: s.look.toArray() })), // 03 the archipelago
      { t: 3.05, pos: [1.6 * sx, 14.6, 8.6], look: [2.6 * lx, 12.9, -4] }, // 04 the experience ridge
      { t: 3.6, pos: [3.4 * sx, 15.4, 10.5], look: [2.0 * lx, 13.2, -4] },
      { t: 4.0, pos: [-0.5 * sx, 20, 9], look: [5.4 * lx, 12.2, -5.5] }, // 05 the lattice from above
      { t: 5.0, pos: [0, 7.2, 30], look: [0, 4.2, 0] }, //              06 descending into golden hour
      { t: 6.0, pos: [-4, 9.4, 40], look: [0, 4.0, 0] }, //             final pull back, sun to the side
    ];

    return {
      pos: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, 'catmullrom', 0.3),
      look: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.look)), false, 'catmullrom', 0.3),
      map: keys.map((k, i) => [k.t, i / (keys.length - 1)]),
      baseFov: camera.fov,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier]);

  useFrame((frame, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);

    // After a pause (covered chapter, hidden tab) jump straight to the scroll position.
    if (delta > 0.3) {
      s.t = journey.t;
      s.lastT = journey.t;
    }

    const follow = animate ? 1 - Math.exp(-dt * 2.6) : 1;
    s.t += (journey.t - s.t) * follow;
    journey.smoothT = s.t;

    /* Smoothed scroll speed, normalized to roughly 0..1. */
    const rawSpeed = Math.abs(s.t - s.lastT) / Math.max(dt, 0.001);
    s.lastT = s.t;
    journey.velocity += (Math.min(rawSpeed * 0.55, 1.6) - journey.velocity) * (1 - Math.exp(-dt * 3));

    const pointer = journey.mouse.active ? journey.mouse : { x: 0, y: 0 };
    const ease = animate ? 1 - Math.exp(-dt * 2.2) : 1;
    s.mx += (pointer.x - s.mx) * ease;
    s.my += (pointer.y - s.my) * ease;

    let intro = 0;
    if (journey.introStart != null) {
      intro = animate ? Math.min(1, (performance.now() - journey.introStart) / INTRO_MS) : 1;
    }
    const introEase = 1 - (1 - intro) ** 3;

    const u = piecewise(s.t, path.map);
    path.pos.getPoint(u, scratch.pos);
    path.look.getPoint(u, scratch.look);

    if (animate) {
      const time = frame.clock.elapsedTime;
      scratch.pos.x += Math.sin(time * 0.12) * 0.3 + s.mx * 0.9;
      scratch.pos.y += Math.sin(time * 0.17) * 0.15 + s.my * 0.45;
      scratch.look.x += s.mx * 0.3;
      scratch.look.y += s.my * 0.15;
    }

    camera.position.lerpVectors(INTRO_POS, scratch.pos, introEase);
    scratch.lookNow.lerpVectors(INTRO_LOOK, scratch.look, introEase);
    camera.lookAt(scratch.lookNow);

    /* Bank into lateral motion. */
    const vx = (camera.position.x - s.prevX) / Math.max(dt, 0.001);
    const vz = (camera.position.z - s.prevZ) / Math.max(dt, 0.001);
    s.prevX = camera.position.x;
    s.prevZ = camera.position.z;
    const lateral = THREE.MathUtils.clamp((vx * Math.cos(camera.rotation.y) || 0) * 0.012, -0.09, 0.09);
    s.bank += ((animate ? lateral : 0) - s.bank) * (1 - Math.exp(-dt * 2.5));
    camera.rotateZ(s.bank);
    void vz;

    /* Lens breathing: wider during fast flight, settles when holding. */
    const targetFov = path.baseFov * (1 + Math.min(journey.velocity, 1) * 0.07) + (1 - introEase) * 6;
    if (Math.abs(targetFov - s.fov) > 0.01) {
      s.fov = s.fov ? s.fov + (targetFov - s.fov) * (1 - Math.exp(-dt * 3)) : targetFov;
      camera.fov = s.fov;
      camera.updateProjectionMatrix();
    }

    /* Atmosphere, fog and background follow the journey. */
    updateAtmosphere(s.t);
    if (scene.fog) {
      const mistPull = atmo.mist * 10;
      scene.fog.near = FOG_START.near + (FOG_END.near - FOG_START.near) * introEase - mistPull * 0.4;
      scene.fog.far = FOG_START.far + (FOG_END.far - FOG_START.far) * introEase - mistPull * 2.2;
      scene.fog.color.copy(atmo.horizon);
    }
    if (scene.background?.isColor) scene.background.copy(atmo.horizon);
  }, -2);

  return null;
}
