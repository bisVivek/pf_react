import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeFishTexture } from './geometry';

/*
  Life in the world: a fish silhouette gliding just under the surface
  in front of the island, and a small flock of birds circling the
  monolith high up. Both are lightweight billboards.
*/

export function Fish({ animate = true }) {
  const ref = useRef(null);
  const texture = useMemo(() => makeFishTexture(), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        opacity: 0.4,
        fog: true,
      }),
    [texture]
  );

  useEffect(
    () => () => {
      material.dispose();
      texture.dispose();
    },
    [material, texture]
  );

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh || !animate) return;
    const t = clock.elapsedTime * 0.07;
    // A slow figure-of-eight pass in front of the island.
    const x = Math.sin(t) * 9.5;
    const z = 9.5 + Math.sin(t * 2) * 2.4;
    const heading = Math.atan2(Math.cos(t) * 9.5, Math.cos(t * 2) * 4.8) ;
    mesh.position.set(x, 0.045, z);
    mesh.rotation.z = -heading + Math.PI / 2;
    material.opacity = 0.3 + 0.12 * Math.sin(t * 5);
  });

  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} material={material} renderOrder={-4}>
      <planeGeometry args={[3.6, 1.8]} />
    </mesh>
  );
}

function makeBirdTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = 'rgba(32,54,46,0.9)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, 22);
  ctx.quadraticCurveTo(20, 8, 32, 20);
  ctx.quadraticCurveTo(44, 8, 58, 22);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const BIRDS = Array.from({ length: 7 }, (_, i) => ({
  phase: (i / 7) * Math.PI * 2,
  radius: 7.5 + (i % 3) * 1.6,
  height: 12.2 + (i % 4) * 0.7,
  speed: 0.16 + (i % 3) * 0.03,
  flap: 2.4 + (i % 5) * 0.4,
  size: 0.55 + (i % 3) * 0.18,
}));

export function Birds({ animate = true }) {
  const refs = useRef([]);
  const texture = useMemo(() => makeBirdTexture(), []);
  const materials = useMemo(
    () =>
      BIRDS.map(
        () => new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.8, fog: true })
      ),
    [texture]
  );

  useEffect(
    () => () => {
      materials.forEach((m) => m.dispose());
      texture.dispose();
    },
    [materials, texture]
  );

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    refs.current.forEach((sprite, i) => {
      if (!sprite) return;
      const bird = BIRDS[i];
      const a = t * bird.speed + bird.phase;
      sprite.position.set(
        Math.cos(a) * bird.radius,
        bird.height + Math.sin(t * 0.7 + bird.phase) * 0.5,
        Math.sin(a) * bird.radius
      );
      const flap = 0.55 + Math.abs(Math.sin(t * bird.flap + bird.phase)) * 0.45;
      sprite.scale.set(bird.size, bird.size * flap * 0.5, 1);
    });
  });

  return BIRDS.map((bird, i) => (
    <sprite key={i} ref={(el) => { refs.current[i] = el; }} material={materials[i]} />
  ));
}
