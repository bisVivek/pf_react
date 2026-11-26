import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD } from '../palette';
import { journey } from '../journey';
import { workStops } from '../formation';
import { makeFloatingIsland, makeMonolith, makePine, seeded } from './geometry';

/*
  Two groups of floating islands.
  - Ambient islands: high and wide of the hero frame, visible once the
    camera climbs. They bob, drift, and lean with scroll speed, as if
    the journey's wind pushes them.
  - The work archipelago: four larger islands on a ring, one per
    project, each with pines and a small standing stone. The camera
    flies this ring during Selected work.
*/

const AMBIENT = [
  { position: [-32, 24, -16], radius: 1.7, depth: 2.9, trees: 4, phase: 0.0 },
  { position: [24, 25, -22], radius: 2.1, depth: 3.3, trees: 5, phase: 1.7 },
  { position: [-28, 28, -30], radius: 2.6, depth: 3.9, trees: 6, phase: 3.1 },
  { position: [34, 21, -12], radius: 1.3, depth: 2.3, trees: 3, phase: 4.4 },
  { position: [8, 28, -34], radius: 1.6, depth: 2.7, trees: 3, phase: 5.2 },
];

function IslandPines({ geometry, material, radius, count, seed, lift = 0 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const random = seeded(seed);
    const matrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const color = new THREE.Color();
    const a = new THREE.Color(WORLD.pine);
    const b = new THREE.Color(WORLD.pineDark);
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const r = random() * radius * 0.62;
      p.set(Math.cos(angle) * r, radius * 0.16 + lift, Math.sin(angle) * r);
      q.setFromAxisAngle(up, random() * Math.PI);
      s.setScalar(0.45 + random() * 0.5);
      matrix.compose(p, q, s);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.copy(a).lerp(b, random()));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, radius, seed, lift]);

  return <instancedMesh ref={ref} args={[geometry, material, count]} />;
}

export default function FloatingIslands({ tier, animate = true }) {
  const ambientRefs = useRef([]);
  const workRefs = useRef([]);
  const stops = useMemo(() => workStops(tier), [tier]);

  const assets = useMemo(() => {
    const rock = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
    const monolithMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    const pineMaterial = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9, metalness: 0 });
    const pine = makePine();
    const ambient = AMBIENT.map((island, i) => makeFloatingIsland({
      radius: island.radius,
      depth: island.depth,
      palette: WORLD,
      seed: 5 + i * 2.3,
    }));
    const work = stops.map((_, i) => makeFloatingIsland({
      radius: 3.1,
      depth: 4.6,
      palette: WORLD,
      seed: 40 + i * 3.7,
    }));
    const marker = makeMonolith({ height: 2.6, radius: 0.55, seed: 21, palette: WORLD });
    return { rock, monolithMaterial, pineMaterial, pine, ambient, work, marker };
  }, [stops]);

  useEffect(
    () => () => {
      assets.rock.dispose();
      assets.monolithMaterial.dispose();
      assets.pineMaterial.dispose();
      assets.pine.dispose();
      assets.marker.dispose();
      assets.ambient.forEach((g) => g.dispose());
      assets.work.forEach((g) => g.dispose());
    },
    [assets]
  );

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    const lean = Math.min(journey.velocity, 1);
    ambientRefs.current.forEach((group, i) => {
      if (!group) return;
      const island = AMBIENT[i];
      group.position.y = island.position[1] + Math.sin(t * 0.45 + island.phase) * 0.3;
      group.position.x = island.position[0] + Math.sin(t * 0.1 + island.phase * 2) * 0.5;
      group.rotation.y = Math.sin(t * 0.08 + island.phase) * 0.15;
      group.rotation.z = Math.sin(t * 0.33 + island.phase) * 0.02 + lean * 0.06 * (i % 2 === 0 ? 1 : -1);
    });
    workRefs.current.forEach((group, i) => {
      if (!group) return;
      const stop = stops[i];
      group.position.y = stop.island.y + Math.sin(t * 0.35 + i * 1.9) * 0.22;
      group.rotation.z = Math.sin(t * 0.28 + i) * 0.015 + lean * 0.04;
    });
  });

  return (
    <group>
      {AMBIENT.map((island, i) => (
        <group key={`a${i}`} ref={(el) => { ambientRefs.current[i] = el; }} position={island.position}>
          <mesh geometry={assets.ambient[i]} material={assets.rock} />
          <IslandPines
            geometry={assets.pine}
            material={assets.pineMaterial}
            radius={island.radius}
            count={island.trees}
            seed={90 + i}
          />
        </group>
      ))}

      {stops.map((stop, i) => (
        <group
          key={`w${i}`}
          ref={(el) => { workRefs.current[i] = el; }}
          position={[stop.island.x, stop.island.y, stop.island.z]}
          rotation-y={stop.facing + Math.PI}
        >
          <mesh geometry={assets.work[i]} material={assets.rock} />
          <mesh geometry={assets.marker} material={assets.monolithMaterial} position={[-1.6, 0.4, 0.6]} rotation-y={i * 1.3} />
          <IslandPines
            geometry={assets.pine}
            material={assets.pineMaterial}
            radius={3.1}
            count={7}
            seed={140 + i}
            lift={0.1}
          />
        </group>
      ))}
    </group>
  );
}
