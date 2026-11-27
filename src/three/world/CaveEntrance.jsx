import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD } from '../palette';
import {
  makeBeamTexture,
  makeBoulder,
  makeCloudTexture,
  makeDripstone,
  makeGlowTexture,
  makeMonolith,
  makeRockArch,
  seeded,
} from './geometry';

/*
  The way into the cave, built as a real grotto at the monolith's foot:
  - a lumpy, moss-crowned rock arch, lit teal from inside
  - a recessed hollow behind it whose depths glow, with real parallax
  - dripstone teeth hanging from the arch and silhouetted deeper inside
  - glowing crystals at its feet, mist spilling out over the ground,
    a soft beam of light, fireflies, and a glow streak on the water
*/

const SCALE = 1.35;
const ARCH_RADIUS = 1.05;
const ARCH_TUBE = 0.42;

let cachedMouth = null;

/** Where the cave mouth sits: just in front of the stone's surface, at its foot. */
export function caveMouth() {
  if (cachedMouth) return cachedMouth;
  const geometry = makeMonolith({ height: 11, radius: 2.3, seed: 2, palette: WORLD });
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
  mesh.updateMatrixWorld();
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 0.9, 20), new THREE.Vector3(0, 0, -1));
  const hit = ray.intersectObject(mesh, false)[0];
  geometry.dispose();
  mesh.material.dispose();
  const surfaceZ = hit ? hit.point.z : 2.4;
  cachedMouth = {
    center: new THREE.Vector3(0, 0.55, surfaceZ + 0.95),
    inner: (ARCH_RADIUS - ARCH_TUBE) * SCALE, // opening radius
  };
  return cachedMouth;
}

const hollowVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vLocal = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const hollowFragment = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vLocal;
  varying vec3 vWorld;
  #include <fog_pars_fragment>
  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
      mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y),
      u.z);
  }
  void main() {
    // The hollow is a dome opening toward +z; depth runs into -z.
    float depth = clamp(-vLocal.z / 1.2, 0.0, 1.0);
    float radial = length(vLocal.xy);
    float rock = noise3(vLocal * 4.0) * 0.6 + noise3(vLocal * 9.0) * 0.4;
    vec3 color = mix(vec3(0.003, 0.012, 0.011), vec3(0.015, 0.05, 0.045), rock);
    // A bright passage continuing deeper: a glowing core at the back center.
    float core = smoothstep(0.85, 0.05, radial) * smoothstep(0.15, 1.0, depth);
    vec3 glow = mix(vec3(0.03, 0.42, 0.38), vec3(0.8, 1.0, 0.96), core * core);
    color += glow * core * (1.1 + 0.2 * uPulse);
    // Light grazing the hollow's walls toward the back.
    color += vec3(0.02, 0.2, 0.18) * depth * depth * (0.4 + rock);
    // Specks of bioluminescence.
    vec3 c = vLocal * 7.0;
    vec3 ci = floor(c);
    float h = hash13(ci);
    float d = length(fract(c) - 0.5);
    color += vec3(0.3, 1.0, 0.85) * step(0.9, h) * smoothstep(0.22, 0.0, d) * (0.6 + 0.4 * sin(uTime * 2.0 + h * 30.0));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

const beamVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vFacing = abs(dot(n, normalize(cameraPosition - world.xyz)));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const beamFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    // vUv.y: 1 at the mouth, 0 at the far end of the beam.
    float a = pow(vUv.y, 1.8) * pow(vFacing, 1.6) * uOpacity;
    gl_FragColor = vec4(vec3(0.55, 1.0, 0.92), a);
    #include <colorspace_fragment>
  }
`;

export default function CaveEntrance({ animate = true }) {
  const lightRef = useRef(null);
  const innerLightRef = useRef(null);
  const teethRef = useRef(null);
  const crystalRef = useRef(null);
  const mistRefs = useRef([]);
  const haloRef = useRef(null);

  const mouth = useMemo(() => caveMouth(), []);

  const assets = useMemo(() => {
    const random = seeded(77);
    const arch = makeRockArch({ radius: ARCH_RADIUS, tube: ARCH_TUBE, seed: 17, palette: WORLD });
    // Smooth shading: weathered rock, not crystal facets, under the close teal light.
    const archMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });

    const hollow = new THREE.SphereGeometry(0.98, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    hollow.rotateX(-Math.PI / 2); // cap points into -z, opening faces +z
    hollow.scale(1.05, 1.1, 1.2);
    const hollowMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uPulse: { value: 0 } }]),
      vertexShader: hollowVertex,
      fragmentShader: hollowFragment,
    });

    const feet = makeBoulder({ palette: WORLD, seed: 41 });

    // Dark wet floor inside the hollow, so the grassy shore never shows through.
    const floor = new THREE.CircleGeometry(1, 32);
    floor.rotateX(-Math.PI / 2);
    const floorGlow = makeGlowTexture([
      [0, 'rgba(143,245,228,1)'],
      [0.35, 'rgba(42,156,143,0.95)'],
      [0.75, 'rgba(11,59,53,0.7)'],
      [1, 'rgba(6,34,31,0)'],
    ]);
    const floorMaterial = new THREE.MeshBasicMaterial({
      map: floorGlow,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      fog: true,
    });

    const drip = makeDripstone(31);
    const dripMaterial = new THREE.MeshBasicMaterial({ color: '#06201c', fog: true });
    const teeth = [];
    for (let i = 0; i < 9; i += 1) {
      const x = -0.62 + (i / 8) * 1.24 + (random() - 0.5) * 0.08;
      const depthIn = i % 3 === 0 ? -0.55 : -0.05; // a few deeper inside, silhouetted against the glow
      const top = Math.sqrt(Math.max(0, 0.9 - x * x)) * 0.98;
      teeth.push({ x, y: top, z: depthIn, len: 0.32 + random() * 0.33, w: 0.045 + random() * 0.05 });
    }

    const crystal = new THREE.OctahedronGeometry(1, 0);
    const crystalMaterial = new THREE.MeshBasicMaterial({ color: '#7ff5e2', toneMapped: false, fog: true });
    const crystals = [];
    [-1, 1].forEach((side) => {
      for (let j = 0; j < 4; j += 1) {
        crystals.push({
          p: new THREE.Vector3(side * (0.95 + random() * 0.35), 0.05 + random() * 0.12, 0.25 + random() * 0.35),
          s: new THREE.Vector3(0.04 + random() * 0.04, 0.12 + random() * 0.2, 0.04 + random() * 0.04),
          rz: side * (0.2 + random() * 0.6),
        });
      }
    });

    const glowTexture = makeGlowTexture([
      [0, 'rgba(150,255,235,0.8)'],
      [0.35, 'rgba(70,225,205,0.25)'],
      [1, 'rgba(40,180,170,0)'],
    ]);
    const haloMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.35,
    });
    const crystalGlowMaterial = haloMaterial.clone();
    crystalGlowMaterial.opacity = 0.5;
    const streakMaterial = new THREE.MeshBasicMaterial({
      map: glowTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.4,
      toneMapped: false,
    });

    const mistTexture = makeCloudTexture(19);
    const mistMaterials = Array.from({ length: 4 }, () =>
      new THREE.SpriteMaterial({
        map: mistTexture,
        color: '#7ff0dc',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      })
    );

    const beamTexture = makeBeamTexture();
    const beam = new THREE.CylinderGeometry(0.7, 2.0, 5.5, 72, 1, true);
    beam.translate(0, -2.75, 0);
    beam.rotateX(-Math.PI / 2 + 0.12); // out of the mouth, toward the viewer, dipping to the water
    const beamMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uOpacity: { value: 0.1 } },
      vertexShader: beamVertex,
      fragmentShader: beamFragment,
    });

    const fireflyCount = 46;
    const ffPositions = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i += 1) {
      ffPositions.set([(random() - 0.5) * 3.6, 0.2 + random() * 2.2, 0.2 + random() * 2.6], i * 3);
    }
    const fireflies = new THREE.BufferGeometry();
    fireflies.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
    const fireflyMaterial = new THREE.PointsMaterial({
      map: glowTexture,
      size: 0.12,
      color: '#9ffbe9',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    return {
      arch,
      archMaterial,
      hollow,
      hollowMaterial,
      floor,
      floorGlow,
      floorMaterial,
      feet,
      drip,
      dripMaterial,
      teeth,
      crystal,
      crystalMaterial,
      crystals,
      glowTexture,
      haloMaterial,
      crystalGlowMaterial,
      streakMaterial,
      mistTexture,
      mistMaterials,
      beamTexture,
      beam,
      beamMaterial,
      fireflies,
      fireflyMaterial,
    };
  }, []);

  useEffect(
    () => () => {
      Object.values(assets).forEach((value) => {
        if (Array.isArray(value)) value.forEach((item) => item?.dispose?.());
        else value?.dispose?.();
      });
    },
    [assets]
  );

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    if (teethRef.current) {
      assets.teeth.forEach((tooth, i) => {
        p.set(tooth.x, tooth.y, tooth.z);
        s.set(tooth.w, tooth.len, tooth.w);
        m.compose(p, q.identity(), s);
        teethRef.current.setMatrixAt(i, m);
      });
      teethRef.current.instanceMatrix.needsUpdate = true;
    }
    if (crystalRef.current) {
      assets.crystals.forEach((c, i) => {
        e.set(0, 0, c.rz);
        q.setFromEuler(e);
        m.compose(c.p, q, c.s);
        crystalRef.current.setMatrixAt(i, m);
      });
      crystalRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [assets]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const pulse = animate ? 0.5 + 0.5 * Math.sin(t * 1.3) * 0.7 + 0.15 * Math.sin(t * 3.7) : 0.5;
    assets.hollowMaterial.uniforms.uTime.value += animate ? Math.min(delta, 0.05) : 0;
    assets.hollowMaterial.uniforms.uPulse.value = pulse;
    assets.beamMaterial.uniforms.uOpacity.value = 0.035 + pulse * 0.025;
    if (lightRef.current) lightRef.current.intensity = 7 + pulse * 3;
    if (innerLightRef.current) innerLightRef.current.intensity = 2.2 + pulse * 1.2;
    if (haloRef.current) haloRef.current.material.opacity = 0.28 + pulse * 0.12;

    mistRefs.current.forEach((sprite, i) => {
      if (!sprite) return;
      // Each puff drifts out of the mouth and fades, then loops.
      const life = animate ? ((t * 0.12 + i / 4) % 1) : 0.5;
      sprite.position.set(Math.sin(i * 2.1) * 0.5, 0.35 + life * 0.25, 0.2 + life * 2.4);
      const size = 1.6 + life * 2.4;
      sprite.scale.set(size, size * 0.45, 1);
      sprite.material.opacity = Math.sin(life * Math.PI) * 0.22;
    });
  });

  const { center } = mouth;

  return (
    <group position={center}>
      {/* The recessed hollow, then the rock arch framing it */}
      <mesh geometry={assets.hollow} material={assets.hollowMaterial} scale={SCALE} position={[0, 0, -0.05]} />
      <mesh
        geometry={assets.floor}
        material={assets.floorMaterial}
        position={[0, -0.04, -0.62 * SCALE]}
        scale={[0.9 * SCALE, 1, 0.66 * SCALE]}
      />
      <mesh geometry={assets.arch} material={assets.archMaterial} scale={SCALE} castShadow receiveShadow />
      <mesh geometry={assets.feet} material={assets.archMaterial} position={[-1.45, -0.2, 0.15]} scale={[0.6, 0.55, 0.55]} rotation-y={0.6} />
      <mesh geometry={assets.feet} material={assets.archMaterial} position={[1.5, -0.25, 0.05]} scale={[0.55, 0.5, 0.6]} rotation-y={2.2} />

      <group scale={SCALE}>
        <instancedMesh ref={teethRef} args={[assets.drip, assets.dripMaterial, assets.teeth.length]} />
      </group>

      <instancedMesh ref={crystalRef} args={[assets.crystal, assets.crystalMaterial, assets.crystals.length]} />
      <sprite position={[-1.15, 0.25, 0.5]} scale={[1.1, 1.1, 1]} material={assets.crystalGlowMaterial} />
      <sprite position={[1.15, 0.25, 0.5]} scale={[1.1, 1.1, 1]} material={assets.crystalGlowMaterial} />

      <mesh geometry={assets.beam} material={assets.beamMaterial} position={[0, 0.55, -0.2]} renderOrder={4} />
      <sprite ref={haloRef} position={[0, 0.55, 0.3]} scale={[3.4, 2.6, 1]} material={assets.haloMaterial} />

      {assets.mistMaterials.map((material, i) => (
        <sprite key={i} ref={(el) => { mistRefs.current[i] = el; }} material={material} />
      ))}

      <points geometry={assets.fireflies} material={assets.fireflyMaterial} />

      {/* Teal light from deep inside, catching the arch and nearby rocks */}
      <pointLight ref={innerLightRef} position={[0, 0.45, -0.4]} color="#5ff0dc" intensity={5} distance={3.5} decay={2} />
      <pointLight ref={lightRef} position={[0, 0.7, 0.9]} color="#5ff0dc" intensity={8} distance={7} decay={2} />

      <mesh
        position={[0, -center.y + 0.035, 3.0]}
        rotation-x={-Math.PI / 2}
        material={assets.streakMaterial}
        renderOrder={-3}
      >
        <planeGeometry args={[2.2, 6.5]} />
      </mesh>
    </group>
  );
}

/* Kept for callers that only need the doorway's center line. */
export function findDoorway() {
  const { center } = caveMouth();
  return new THREE.Vector3(0, center.y + 0.45, center.z);
}
