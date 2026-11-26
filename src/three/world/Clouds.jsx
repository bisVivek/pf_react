import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { atmo } from '../atmosphere';
import { makeCloudTexture, seeded } from './geometry';

/*
  Three cloud layers from soft billboard sprites:
  - thin stretched streaks high in the sky,
  - a sea of clouds the camera rises through,
  - ground mist drifting just above the water, which thickens and
    thins with the atmosphere's mist value.
  All sprites take a faint tint from the time of day.
*/
export default function Clouds({ count, animate = true }) {
  const sprites = useRef([]);
  const tint = useMemo(() => new THREE.Color(), []);

  const textures = useMemo(() => [makeCloudTexture(1), makeCloudTexture(7), makeCloudTexture(13)], []);

  const clouds = useMemo(() => {
    const random = seeded(42);
    const list = [];
    const groundCount = Math.max(4, Math.round(count * 0.3));
    for (let i = 0; i < groundCount; i += 1) {
      list.push({
        kind: 'ground',
        x: -40 + random() * 80,
        y: 0.7 + random() * 1.3,
        z: -18 + random() * 42,
        sx: 30 + random() * 26,
        sy: 2.6 + random() * 2.4,
        opacity: 0.2 + random() * 0.2,
        speed: 0.18 + random() * 0.2,
        texture: i % 3,
      });
    }
    for (let i = 0; i < count; i += 1) {
      const sea = i % 3 !== 0;
      list.push(
        sea
          ? {
              kind: 'sea',
              x: -42 + random() * 84,
              y: 8.6 + random() * 2.2,
              z: -38 + random() * 32,
              sx: 12 + random() * 13,
              sy: 4.5 + random() * 4,
              opacity: 0.72 + random() * 0.22,
              speed: 0.12 + random() * 0.22,
              texture: i % 3,
            }
          : {
              kind: 'streak',
              x: -55 + random() * 110,
              y: 17 + random() * 10,
              z: -52 + random() * 24,
              sx: 34 + random() * 30,
              sy: 2.2 + random() * 2.2,
              opacity: 0.35 + random() * 0.2,
              speed: 0.3 + random() * 0.3,
              texture: i % 3,
            }
      );
    }
    return list;
  }, [count]);

  const materials = useMemo(
    () =>
      clouds.map(
        (cloud) =>
          new THREE.SpriteMaterial({
            map: textures[cloud.texture],
            transparent: true,
            depthWrite: false,
            opacity: cloud.opacity,
            fog: true,
          })
      ),
    [clouds, textures]
  );

  useEffect(
    () => () => {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
    [materials, textures]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    tint.setRGB(1, 1, 1).lerp(atmo.horizon, 0.35);
    sprites.current.forEach((sprite, i) => {
      if (!sprite) return;
      const cloud = clouds[i];
      if (animate) {
        sprite.position.x += cloud.speed * dt;
        if (sprite.position.x > 56) sprite.position.x = -56;
      }
      const material = materials[i];
      material.color.copy(tint);
      if (cloud.kind === 'ground') {
        material.opacity = cloud.opacity * (0.35 + atmo.mist * 0.8);
      }
    });
  });

  return clouds.map((cloud, i) => (
    <sprite
      key={i}
      ref={(el) => { sprites.current[i] = el; }}
      position={[cloud.x, cloud.y, cloud.z]}
      scale={[cloud.sx, cloud.sy, 1]}
      material={materials[i]}
    />
  ));
}
