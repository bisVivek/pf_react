import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WORLD } from '../palette';
import { makeBoulder, makeDeadTree, makeMonolith, makePeak, makeShore, seeded } from './geometry';

/*
  The hero island, art directed after the reference mood: one tall
  smooth standing stone in milky water, ringed by low mossy boulders
  with small red blossoms, lily pads and a bare tree. Distant ranges
  stay for the later chapters, softened by fog.
*/

function useInstances(ref, items, apply) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const color = new THREE.Color();
    items.forEach((item, i) => {
      euler.set(item.tiltX ?? 0, item.rotation ?? 0, item.tiltZ ?? 0);
      quaternion.setFromEuler(euler);
      position.set(item.x, item.y, item.z);
      scale.setScalar(item.scale);
      if (item.scaleY) scale.y = item.scaleY * item.scale;
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(i, matrix);
      if (apply) {
        apply(item, color);
        mesh.setColorAt(i, color);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [ref, items, apply]);
}

export default function Landscape({ settings, shadows = false }) {
  const boulderRef = useRef(null);
  const lilyRef = useRef(null);
  const blossomRef = useRef(null);

  const assets = useMemo(() => {
    const random = seeded(7);
    const rock = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
    const monolithMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    const ranges = new THREE.MeshStandardMaterial({ color: WORLD.ranges, flatShading: true, roughness: 1, metalness: 0 });
    const lilyMaterial = new THREE.MeshStandardMaterial({ color: WORLD.lily, roughness: 0.8, side: THREE.DoubleSide });
    const blossomMaterial = new THREE.MeshStandardMaterial({ color: WORLD.blossom, roughness: 0.6, flatShading: true });
    const treeMaterial = new THREE.MeshStandardMaterial({ color: '#5c665c', roughness: 1, metalness: 0 });

    const monolith = makeMonolith({ height: 11, radius: 2.3, seed: 2, palette: WORLD });
    const sideStone = makeMonolith({ height: 3.4, radius: 1.15, seed: 9, palette: WORLD });
    const shore = makeShore({ radius: 6.4, palette: WORLD });
    const boulder = makeBoulder({ palette: WORLD, seed: 3 });
    const deadTree = makeDeadTree(11);
    const lily = new THREE.CircleGeometry(0.34, 10);
    lily.rotateX(-Math.PI / 2);
    const blossom = new THREE.IcosahedronGeometry(0.1, 0);

    const rangePeaks = Array.from({ length: settings.ranges }, (_, i) => {
      const angle = Math.PI * (1.06 + (i / Math.max(1, settings.ranges - 1)) * 0.88) + (random() - 0.5) * 0.12;
      const distance = 46 + random() * 24;
      return {
        geometry: makePeak({
          radius: 8 + random() * 8,
          height: 10 + random() * 12,
          seed: 10 + i * 3.1,
          radial: 20,
          rings: 12,
          crag: 0.4,
          palette: WORLD,
          moss: false,
        }),
        position: [Math.cos(angle) * distance, -0.5, Math.sin(angle) * distance],
        rotation: random() * Math.PI,
      };
    });

    return {
      materials: { rock, monolithMaterial, ranges, lilyMaterial, blossomMaterial, treeMaterial },
      geometries: { monolith, sideStone, shore, boulder, deadTree, lily, blossom },
      rangePeaks,
    };
  }, [settings.ranges]);

  useEffect(
    () => () => {
      Object.values(assets.materials).forEach((m) => m.dispose());
      Object.values(assets.geometries).forEach((g) => g.dispose());
      assets.rangePeaks.forEach((p) => p.geometry.dispose());
    },
    [assets]
  );

  /* Mossy boulders ringing the monolith, a few lower ones further out. */
  const boulders = useMemo(() => {
    const random = seeded(21);
    const ring = Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2 + random() * 0.5;
      const r = 2.7 + random() * 1.7;
      return {
        x: Math.cos(angle) * r,
        y: 0.12,
        z: Math.sin(angle) * r,
        scale: 0.8 + random() * 1.1,
        scaleY: 0.8,
        rotation: random() * Math.PI,
        shade: random(),
      };
    });
    const outliers = Array.from({ length: 6 }, () => {
      const angle = random() * Math.PI * 2;
      const r = 5.2 + random() * 2.6;
      return {
        x: Math.cos(angle) * r,
        y: -0.05,
        z: Math.sin(angle) * r,
        scale: 0.4 + random() * 0.7,
        rotation: random() * Math.PI,
        shade: random(),
      };
    });
    // Keep the approach to the cave doorway clear.
    return [...ring, ...outliers].filter((b) => !(b.z > 1 && Math.abs(b.x) < 1.9));
  }, []);

  const lilies = useMemo(() => {
    const random = seeded(55);
    return Array.from({ length: 15 }, () => {
      const angle = random() * Math.PI * 2;
      const r = 6.6 + random() * 3.4;
      return { x: Math.cos(angle) * r, y: 0.02, z: Math.sin(angle) * r, scale: 0.7 + random() * 0.7, rotation: random() * 6 };
    });
  }, []);

  /* Red blossoms on top of some boulders and lily pads. */
  const blossoms = useMemo(() => {
    const random = seeded(77);
    const onBoulders = boulders
      .filter((_, i) => i % 3 === 0)
      .map((b) => ({ x: b.x + (random() - 0.5) * 0.4, y: 0.2 + b.scale * 0.72, z: b.z + (random() - 0.5) * 0.4, scale: 1 }));
    const onLilies = lilies.filter((_, i) => i % 2 === 0).map((l) => ({ x: l.x, y: 0.1, z: l.z, scale: 0.9 }));
    return [...onBoulders, ...onLilies];
  }, [boulders, lilies]);

  const mossA = useMemo(() => new THREE.Color('#ffffff'), []);
  const mossB = useMemo(() => new THREE.Color('#cfe8c2'), []);
  const tintBoulder = useMemo(() => (item, color) => color.copy(mossA).lerp(mossB, item.shade ?? 0), [mossA, mossB]);

  useInstances(boulderRef, boulders, tintBoulder);
  useInstances(lilyRef, lilies);
  useInstances(blossomRef, blossoms);

  const { materials, geometries, rangePeaks } = assets;

  return (
    <group>
      <mesh geometry={geometries.monolith} material={materials.monolithMaterial} castShadow={shadows} receiveShadow={shadows} />
      <mesh geometry={geometries.sideStone} material={materials.monolithMaterial} position={[-3.6, 0, 0.8]} rotation-y={1.2} castShadow={shadows} />
      <mesh geometry={geometries.sideStone} material={materials.monolithMaterial} position={[3.2, 0, -1.4]} rotation-y={2.6} scale={0.72} castShadow={shadows} />
      <mesh geometry={geometries.shore} material={materials.rock} receiveShadow={shadows} />
      <mesh geometry={geometries.deadTree} material={materials.treeMaterial} position={[4.1, 0.35, 0.6]} rotation-y={0.7} scale={1.15} />

      <instancedMesh ref={boulderRef} args={[geometries.boulder, materials.rock, boulders.length]} castShadow={shadows} receiveShadow={shadows} />
      <instancedMesh ref={lilyRef} args={[geometries.lily, materials.lilyMaterial, lilies.length]} />
      <instancedMesh ref={blossomRef} args={[geometries.blossom, materials.blossomMaterial, blossoms.length]} />

      {rangePeaks.map((peak, i) => (
        <mesh
          key={i}
          geometry={peak.geometry}
          material={materials.ranges}
          position={peak.position}
          rotation-y={peak.rotation}
        />
      ))}
    </group>
  );
}
