import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD } from './palette';
import { journey, markWorldReady, on } from './journey';
import { getTier, prefersReducedMotion, TIER_SETTINGS } from './device';
import Sky from './world/Sky';
import Water from './world/Water';
import Landscape from './world/Landscape';
import FloatingIslands from './world/FloatingIslands';
import Clouds from './world/Clouds';
import { Birds, Fish } from './world/Fauna';
import Particles from './world/Particles';
import CameraRig from './world/CameraRig';
import LightRig from './world/LightRig';
import CaveEntrance from './world/CaveEntrance';
import Cave from './world/Cave';

/* Hands the canvas' invalidate() to the DOM and reports the first rendered frame. */
function Bridge() {
  const invalidate = useThree((s) => s.invalidate);
  const signalled = useRef(false);

  useEffect(() => {
    journey.invalidate = invalidate;
    return () => {
      journey.invalidate = null;
    };
  }, [invalidate]);

  useFrame(() => {
    if (signalled.current) return;
    signalled.current = true;
    requestAnimationFrame(markWorldReady);
  });

  return null;
}

function World({ settings, tier, animate, shadows }) {
  return (
    <>
      <Bridge />
      <LightRig shadows={shadows} />
      <Sky />
      <Water animate={animate} />
      <Landscape settings={settings} shadows={shadows} />
      <CaveEntrance animate={animate} />
      <Cave tier={tier} animate={animate} />
      <FloatingIslands tier={tier} animate={animate} />
      <Clouds count={settings.clouds} animate={animate} />
      <Fish animate={animate} />
      <Birds animate={animate} />
      <Particles count={settings.particles} pointSize={settings.pointSize} tier={tier} animate={animate} />
      <CameraRig tier={tier} animate={animate} />
    </>
  );
}

export default function WorldCanvas() {
  const tier = useMemo(getTier, []);
  const settings = TIER_SETTINGS[tier];
  const reduce = useMemo(prefersReducedMotion, []);
  const shadows = tier === 'high' && !reduce;
  const [covered, setCovered] = useState(journey.covered);

  /* Pause rendering while the About story fully covers the world. */
  useEffect(() => on('covered', setCovered), []);

  /* Pointer drives parallax and particle repulsion on fine pointers only. */
  useEffect(() => {
    if (reduce) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const onMove = (event) => {
      journey.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      journey.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      journey.mouse.active = true;
    };
    const onLeave = () => {
      journey.mouse.active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        flat
        shadows={shadows}
        dpr={settings.dpr}
        frameloop={covered ? 'never' : reduce ? 'demand' : 'always'}
        gl={{ antialias: settings.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ fov: settings.fov, near: 0.1, far: 420, position: [0, 3.2, 38] }}
        onCreated={({ scene, gl }) => {
          scene.background = new THREE.Color(WORLD.horizon);
          scene.fog = new THREE.Fog(WORLD.horizon, 1, 16);
          if (shadows) gl.shadowMap.type = THREE.PCFShadowMap;
        }}
        style={{ pointerEvents: 'none' }}
      >
        <World settings={settings} tier={tier} animate={!reduce} shadows={shadows} />
      </Canvas>
    </div>
  );
}
