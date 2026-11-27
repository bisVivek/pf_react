import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { journey, piecewise } from '../journey';
import { atmo, updateAtmosphere } from '../atmosphere';
import { workStops } from '../formation';
import { CAVE_CUT_IN, CAVE_CUT_OUT, caveCameraKeys } from '../cave';
import { findDoorway } from './CaveEntrance';

const CAVE_FOG = new THREE.Color('#062a27');

/* Which leg of the journey a position belongs to: 0 world, 1 cave, 2 world again. */
const legOf = (t) => (t < CAVE_CUT_IN ? 0 : t < CAVE_CUT_OUT ? 1 : 2);

function buildLeg(keys) {
  return {
    from: keys[0].t,
    to: keys[keys.length - 1].t,
    pos: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, 'catmullrom', 0.3),
    look: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.look)), false, 'catmullrom', 0.3),
    map: keys.map((k, i) => [k.t, i / (keys.length - 1)]),
  };
}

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
    const door = findDoorway();

    /* Leg 0 · the hero push toward the glowing doorway. */
    const hero = [
      { t: 0.0, pos: [0, 2.3, 19.5], look: [0, 4.4, 0] }, //              01 at the water, facing the stone
      { t: 0.14, pos: [0, 1.7, 12], look: [0, 2.2, 0] },
      { t: CAVE_CUT_IN, pos: [0, door.y, door.z + 1.4], look: [0, door.y, door.z] }, // into the light
    ];

    /* Leg 1 · through the cave, toward its bright exit. */
    const cave = caveCameraKeys();

    /* Leg 2 · [t, position, look] — chapters start at whole numbers. */
    const keys = [
      { t: CAVE_CUT_OUT, pos: [0, 4.4, 6.4], look: [0, 6.0, 0] }, //   02 about: canvas hidden behind the story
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
      legs: [buildLeg(hero), buildLeg(cave), buildLeg(keys)],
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

    // Crossing a cut (into or out of the cave) happens instantly, never as a flight through rock.
    let cut = false;
    if (legOf(journey.t) !== legOf(s.t)) {
      s.t = journey.t;
      s.lastT = journey.t;
      cut = true;
    }

    const follow = animate ? 1 - Math.exp(-dt * 2.6) : 1;
    s.t += (journey.t - s.t) * follow;
    journey.smoothT = s.t;
    const legIndex = legOf(s.t);
    const leg = path.legs[legIndex];
    const inCave = legIndex === 1;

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

    const u = piecewise(THREE.MathUtils.clamp(s.t, leg.from, leg.to), leg.map);
    leg.pos.getPoint(u, scratch.pos);
    leg.look.getPoint(u, scratch.look);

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
    const vx = cut ? 0 : (camera.position.x - s.prevX) / Math.max(dt, 0.001);
    s.prevX = camera.position.x;
    s.prevZ = camera.position.z;
    const lateral = THREE.MathUtils.clamp((vx * Math.cos(camera.rotation.y) || 0) * 0.012, -0.09, 0.09);
    s.bank += ((animate ? lateral : 0) - s.bank) * (1 - Math.exp(-dt * 2.5));
    camera.rotateZ(s.bank);

    /* Lens breathing: wider during fast flight, wider still inside the cave. */
    const targetFov =
      path.baseFov * (inCave ? 1.14 : 1) * (1 + Math.min(journey.velocity, 1) * 0.07) + (1 - introEase) * 6;
    if (Math.abs(targetFov - s.fov) > 0.01) {
      s.fov = s.fov ? s.fov + (targetFov - s.fov) * (1 - Math.exp(-dt * 3)) : targetFov;
      camera.fov = s.fov;
      camera.updateProjectionMatrix();
    }

    /* Atmosphere, fog and background follow the journey. */
    updateAtmosphere(s.t);
    if (scene.fog) {
      if (inCave) {
        scene.fog.near = 3;
        scene.fog.far = 34;
        scene.fog.color.copy(CAVE_FOG);
      } else {
        const mistPull = atmo.mist * 10;
        scene.fog.near = FOG_START.near + (FOG_END.near - FOG_START.near) * introEase - mistPull * 0.4;
        scene.fog.far = FOG_START.far + (FOG_END.far - FOG_START.far) * introEase - mistPull * 2.2;
        scene.fog.color.copy(atmo.horizon);
      }
    }
    if (scene.background?.isColor) scene.background.copy(inCave ? CAVE_FOG : atmo.horizon);
  }, -2);

  return null;
}
