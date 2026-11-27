import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { caveCurve, caveRadius } from '../cave';
import {
  fbm,
  makeBeamTexture,
  makeBoulder,
  makeCloudTexture,
  makeDripstone,
  makeGlowTexture,
  seeded,
} from './geometry';
import { WORLD } from '../palette';

/*
  The glowing cave: a long rocky tunnel lit only by what lives in it.
  - Walls: one displaced tube with a custom shader. Rock relief comes
    from a noise-perturbed normal; light comes from the bright exit and
    from each crystal cluster (diffuse, with falloff), plus glowing
    specks, luminous moss and faint strata.
  - Shallow puddles on the floor mirror the exit light.
  - Dripstone (stalactites and stalagmites), floor rocks, crystal
    clusters with halos, low glowing mist, light shafts from the exit,
    fireflies, and icicle silhouettes in front of the opening.
  Everything here is self-lit: the sun above has no effect.
*/

const NOISE = /* glsl */ `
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
  float fbm3(vec3 p) {
    return noise3(p) * 0.55 + noise3(p * 2.1) * 0.3 + noise3(p * 4.3) * 0.15;
  }
`;

const LIGHTS = 8;

const wallVertex = /* glsl */ `
  attribute float aAlong;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vAlong;
  #include <fog_pars_vertex>
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vAlong = aAlong;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const wallFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uExit;
  uniform vec3 uLights[${LIGHTS}];
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vAlong;
  #include <fog_pars_fragment>
  ${NOISE}

  float specks(vec3 p, float scale, float density, float size) {
    vec3 c = p * scale;
    vec3 ci = floor(c);
    vec3 cf = fract(c);
    float h = hash13(ci);
    vec3 off = 0.25 + 0.5 * vec3(hash13(ci + 1.3), hash13(ci + 2.7), hash13(ci + 5.1));
    float d = length(cf - off);
    float tw = 0.55 + 0.45 * sin(uTime * (1.2 + h * 2.5) + h * 40.0);
    return step(density, h) * smoothstep(size, 0.0, d) * tw;
  }

  void main() {
    // Inward normal, roughened with noise so light picks out rock relief.
    vec3 n = -normalize(vNormalW);
    vec3 bump = vec3(noise3(vWorld * 1.9), noise3(vWorld * 1.9 + 5.2), noise3(vWorld * 1.9 + 9.7)) - 0.5;
    n = normalize(n + bump * 0.9);

    float rock = fbm3(vWorld * 0.55);
    float strata = smoothstep(0.35, 0.65, sin(vWorld.y * 7.0 + rock * 4.0) * 0.5 + 0.5);
    vec3 albedo = mix(vec3(0.02, 0.05, 0.048), vec3(0.06, 0.13, 0.12), rock) * (0.85 + strata * 0.3);
    vec3 color = albedo * 0.12; // ambient: almost nothing

    // Light from the bright exit.
    vec3 toExit = uExit - vWorld;
    float dExit = length(toExit);
    float lamExit = max(dot(n, toExit / dExit), 0.0);
    color += albedo * vec3(0.9, 4.2, 3.8) * lamExit * (6.0 / (6.0 + dExit * dExit * 0.06));

    // Light pooled around each crystal cluster.
    for (int i = 0; i < ${LIGHTS}; i++) {
      vec3 d = uLights[i] - vWorld;
      float dl = length(d);
      float lam = max(dot(n, d / dl), 0.0);
      color += albedo * vec3(0.5, 3.2, 2.7) * lam / (1.0 + dl * dl * 0.9);
    }

    // Luminous moss, mostly on the upper walls.
    float moss = smoothstep(0.6, 0.8, fbm3(vWorld * 0.38 + 7.0)) * smoothstep(-0.2, 0.5, -n.y);
    color += vec3(0.008, 0.11, 0.085) * moss;

    // Bioluminescent specks: a sparse bright layer and a fine dim one.
    float s1 = specks(vWorld, 2.4, 0.88, 0.17);
    float s2 = specks(vWorld + 3.7, 6.0, 0.82, 0.14);
    vec3 speckColor = mix(vec3(0.25, 1.0, 0.82), vec3(0.4, 1.0, 0.5), hash13(floor(vWorld * 2.4) + 9.1));
    color += speckColor * (s1 * 1.4 + s2 * 0.45);

    // Wet floor: darker, with a sheen toward the exit.
    float floorness = smoothstep(0.5, 0.85, -normalize(vNormalW).y);
    float exitNear = smoothstep(0.55, 1.0, vAlong);
    color = mix(color, color * 0.55 + vec3(0.02, 0.16, 0.14) * exitNear * exitNear, floorness * 0.8);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

const puddleVertex = /* glsl */ `
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const puddleFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uExit;
  varying vec3 vWorld;
  #include <fog_pars_fragment>
  ${NOISE}
  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    // Gentle ripples tilt the mirror normal.
    float r1 = noise3(vec3(vWorld.xz * 2.2, uTime * 0.35));
    float r2 = noise3(vec3(vWorld.xz * 5.0, uTime * 0.6 + 3.0));
    vec3 N = normalize(vec3((r1 - 0.5) * 0.12 + (r2 - 0.5) * 0.06, 1.0, (r2 - 0.5) * 0.08));
    vec3 R = reflect(-V, N);
    vec3 toExit = normalize(uExit - vWorld);
    float aligned = max(dot(R, toExit), 0.0);
    vec3 color = vec3(0.002, 0.01, 0.009);
    color += vec3(0.25, 1.0, 0.92) * pow(aligned, 40.0) * 2.4;   // sharp mirror of the opening
    color += vec3(0.04, 0.35, 0.32) * pow(aligned, 5.0) * 0.6;   // soft glow around it
    float fresnel = pow(1.0 - max(V.y, 0.0), 4.0);
    color += vec3(0.01, 0.08, 0.07) * fresnel;
    // Glints of the specks above.
    float g = step(0.985, noise3(vec3(vWorld.xz * 14.0, 1.0))) * (0.5 + 0.5 * sin(uTime * 3.0 + vWorld.x * 20.0));
    color += vec3(0.3, 1.0, 0.85) * g * 0.6;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

const fireflyVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute vec4 aRand;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec3 p = position;
    float ph = aRand.x * 6.2831;
    p += vec3(sin(uTime * 0.4 + ph), sin(uTime * 0.55 + ph * 1.3) * 0.6, cos(uTime * 0.35 + ph)) * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (2.0 + aRand.y * 3.5) * uPixelRatio * (8.0 / max(-mv.z, 0.5));
    vAlpha = 0.45 + 0.55 * sin(uTime * (1.5 + aRand.z * 2.0) + ph);
    vColor = mix(vec3(0.35, 1.0, 0.85), vec3(0.6, 1.0, 0.5), aRand.w);
  }
`;

const fireflyFragment = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * max(vAlpha, 0.0);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
    #include <colorspace_fragment>
  }
`;

/* Approximate radial direction around the tunnel axis (the tunnel runs mostly along -z). */
function aroundAxis(center, angle, radius, squash = 0.82) {
  return new THREE.Vector3(center.x + Math.sin(angle) * radius * 1.1, center.y + Math.cos(angle) * radius * squash, center.z);
}

/* Unlit, dark shading for props: darker at the base, a faint teal sheen toward the light. */
function shadeProp(geometry, base, sheen, along = 'y') {
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const colors = new Float32Array(position.count * 3);
  const a = new THREE.Color(base);
  const b = new THREE.Color(sheen);
  const c = new THREE.Color();
  for (let i = 0; i < position.count; i += 1) {
    const k = along === 'y' ? Math.min(1, Math.max(0, -position.getY(i))) : normal.getY(i) * 0.5 + 0.5;
    c.copy(a).lerp(b, k);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

export default function Cave({ tier, animate = true }) {
  const stalRef = useRef(null);
  const crystalRef = useRef(null);
  const rockRef = useRef(null);
  const glowRefs = useRef([]);
  const mistRefs = useRef([]);
  const shaftRefs = useRef([]);
  const compact = tier === 'low';

  const assets = useMemo(() => {
    const random = seeded(311);

    /* Walls */
    const segments = compact ? 140 : 220;
    const radial = compact ? 24 : 36;
    const walls = new THREE.TubeGeometry(caveCurve, segments, 1, radial, false);
    const position = walls.attributes.position;
    const uv = walls.attributes.uv;
    const along = new Float32Array(position.count);
    const centers = [];
    for (let i = 0; i <= segments; i += 1) centers.push(caveCurve.getPointAt(i / segments));
    const v = new THREE.Vector3();
    const dir = new THREE.Vector3();
    for (let i = 0; i < position.count; i += 1) {
      v.fromBufferAttribute(position, i);
      const u = uv.getX(i);
      along[i] = u;
      const center = centers[Math.round(u * segments)];
      dir.copy(v).sub(center).normalize();
      const r = caveRadius(u);
      const n = fbm(v.x * 0.45, v.y * 0.45, v.z * 0.45, 4);
      const fine = fbm(v.x * 1.6 + 4, v.y * 1.6, v.z * 1.6, 2);
      const rr = r * (1 + n * 0.5 + fine * 0.12);
      v.set(center.x + dir.x * rr * 1.12, center.y + dir.y * rr * 0.86, center.z + dir.z * rr);
      if (dir.y < -0.45) v.y = Math.max(v.y, center.y - r * 0.6 + n * 0.12); // walkable floor
      position.setXYZ(i, v.x, v.y, v.z);
    }
    walls.setAttribute('aAlong', new THREE.BufferAttribute(along, 1));
    walls.computeVertexNormals();

    /* Exit */
    const exitU = 0.985;
    const exitPos = caveCurve.getPointAt(exitU);
    const exitTangent = caveCurve.getTangentAt(exitU);
    const exitRadius = caveRadius(1) * 1.7;

    /* Crystal clusters on the lower walls; the first eight also light the walls */
    const clusterCount = compact ? 10 : 18;
    const crystals = [];
    const clusters = [];
    for (let k = 0; k < clusterCount; k += 1) {
      const u = 0.08 + (k / clusterCount) * 0.84 + (random() - 0.5) * 0.04;
      const center = caveCurve.getPointAt(u);
      const r = caveRadius(u);
      const side = k % 2 === 0 ? 1 : -1;
      const angle = side * (1.7 + random() * 0.6);
      const anchor = aroundAxis(center, angle, r * 0.88, 0.7);
      clusters.push(anchor);
      const pieces = 4 + Math.floor(random() * 4);
      for (let j = 0; j < pieces; j += 1) {
        crystals.push({
          p: anchor.clone().add(new THREE.Vector3((random() - 0.5) * 0.55, random() * 0.2, (random() - 0.5) * 0.55)),
          s: new THREE.Vector3(0.06 + random() * 0.08, 0.22 + random() * 0.5, 0.06 + random() * 0.08),
          rz: side * (0.25 + random() * 0.7),
          rx: (random() - 0.5) * 0.7,
        });
      }
    }
    const lightPositions = Array.from({ length: LIGHTS }, (_, i) => {
      const cluster = clusters[Math.floor((i / LIGHTS) * clusters.length)];
      return cluster.clone().add(new THREE.Vector3(0, 0.25, 0));
    });

    const wallMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        { uTime: { value: 0 }, uExit: { value: exitPos.clone() }, uLights: { value: lightPositions } },
      ]),
      vertexShader: wallVertex,
      fragmentShader: wallFragment,
    });
    wallMaterial.uniforms.uLights.value = lightPositions;

    /* Puddles: a water ribbon along the floor; the bumpy floor shapes it into pools */
    const rows = compact ? 90 : 160;
    const puddlePositions = new Float32Array((rows + 1) * 2 * 3);
    const puddleIndex = [];
    for (let i = 0; i <= rows; i += 1) {
      const u = 0.03 + (i / rows) * 0.94;
      const center = caveCurve.getPointAt(u);
      const r = caveRadius(u);
      const y = center.y - r * 0.6 + 0.03; // floor bumps rise through it, leaving separate pools
      const half = r * 1.05;
      puddlePositions.set([center.x - half, y, center.z, center.x + half, y, center.z], i * 6);
      if (i < rows) {
        const a = i * 2;
        puddleIndex.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const puddles = new THREE.BufferGeometry();
    puddles.setAttribute('position', new THREE.BufferAttribute(puddlePositions, 3));
    puddles.setIndex(puddleIndex);
    const puddleMaterial = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        { uTime: { value: 0 }, uExit: { value: exitPos.clone() } },
      ]),
      vertexShader: puddleVertex,
      fragmentShader: puddleFragment,
    });

    /* Dripstone */
    const drip = makeDripstone(23);
    shadeProp(drip, '#020a09', '#0f4a43');
    const dripMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
    const stals = [];
    const stalCount = compact ? 46 : 92;
    for (let i = 0; i < stalCount; i += 1) {
      // Bias toward the far end so icicles silhouette against the opening.
      const u = i < stalCount * 0.25 ? 0.82 + random() * 0.15 : 0.06 + random() * 0.88;
      const center = caveCurve.getPointAt(u);
      const r = caveRadius(u);
      const fromFloor = i % 5 === 0;
      if (fromFloor) {
        const side = random() < 0.5 ? -1 : 1;
        stals.push({
          p: new THREE.Vector3(center.x + side * r * (0.45 + random() * 0.45), center.y - r * 0.6 - 0.05, center.z + (random() - 0.5) * 0.6),
          len: 0.35 + random() * 0.9,
          width: 0.12 + random() * 0.22,
          flip: true,
          tilt: side * random() * 0.15,
        });
      } else {
        const angle = (random() - 0.5) * 1.9;
        stals.push({
          p: aroundAxis(center, angle, r * 1.12, 0.86),
          len: 0.6 + random() * 1.6,
          width: 0.1 + random() * 0.22,
          flip: false,
          tilt: -angle * 0.2,
        });
      }
    }

    /* Floor rocks */
    const rock = makeBoulder({ palette: WORLD, seed: 61 });
    shadeProp(rock, '#020908', '#0c3631', 'normal');
    const rockMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
    const rocks = [];
    const rockCount = compact ? 18 : 34;
    for (let i = 0; i < rockCount; i += 1) {
      const u = 0.05 + random() * 0.9;
      const center = caveCurve.getPointAt(u);
      const r = caveRadius(u);
      const side = random() < 0.5 ? -1 : 1;
      rocks.push({
        p: new THREE.Vector3(center.x + side * r * (0.55 + random() * 0.45), center.y - r * 0.6, center.z + (random() - 0.5) * 0.8),
        s: 0.2 + random() * 0.45,
        ry: random() * Math.PI,
      });
    }

    const crystal = new THREE.OctahedronGeometry(1, 0);
    const crystalMaterial = new THREE.MeshBasicMaterial({ color: '#6ff2dc', toneMapped: false, fog: true });

    /* Fireflies drifting through the tunnel */
    const fireflyCount = compact ? 140 : 300;
    const ff = new Float32Array(fireflyCount * 3);
    const ffRand = new Float32Array(fireflyCount * 4);
    for (let i = 0; i < fireflyCount; i += 1) {
      const u = random();
      const center = caveCurve.getPointAt(u);
      const r = caveRadius(u) * 0.75 * Math.sqrt(random());
      const a = random() * Math.PI * 2;
      ff.set([center.x + Math.cos(a) * r, center.y + Math.sin(a) * r * 0.6 + 0.3, center.z], i * 3);
      ffRand.set([random(), random(), random(), random()], i * 4);
    }
    const fireflies = new THREE.BufferGeometry();
    fireflies.setAttribute('position', new THREE.BufferAttribute(ff, 3));
    fireflies.setAttribute('aRand', new THREE.BufferAttribute(ffRand, 4));
    const fireflyMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
      vertexShader: fireflyVertex,
      fragmentShader: fireflyFragment,
    });

    /* The opening */
    const exitTexture = makeGlowTexture([
      [0, '#ffffff'],
      [0.18, '#d9fff8'],
      [0.45, '#5fe8d6'],
      [0.8, '#13665e'],
      [1, '#0a3a36'],
    ]);
    const exitMaterial = new THREE.MeshBasicMaterial({ map: exitTexture, toneMapped: false, fog: false });

    const glowTexture = makeGlowTexture([
      [0, 'rgba(160,255,240,0.9)'],
      [0.3, 'rgba(80,230,210,0.35)'],
      [1, 'rgba(40,180,170,0)'],
    ]);
    const glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const clusterMaterials = clusters.map(() => glowMaterial.clone());

    /* Low glowing mist hugging the floor */
    const mistTexture = makeCloudTexture(29);
    const mist = Array.from({ length: compact ? 7 : 12 }, (_, i) => {
      const u = 0.1 + (i / (compact ? 7 : 12)) * 0.85;
      const center = caveCurve.getPointAt(u);
      const r = caveRadius(u);
      return {
        p: new THREE.Vector3(center.x + (random() - 0.5) * r * 0.6, center.y - r * 0.45, center.z),
        s: [r * 2.2, r * 0.5],
        material: new THREE.SpriteMaterial({
          map: mistTexture,
          color: '#5fe8d6',
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.1 + u * 0.12,
        }),
        phase: random() * Math.PI * 2,
      };
    });

    /* Light shafts reaching back from the opening */
    const beamTexture = makeBeamTexture();
    const shaftMaterials = [];
    const shafts = Array.from({ length: compact ? 3 : 5 }, (_, i) => {
      const material = new THREE.MeshBasicMaterial({
        map: beamTexture,
        color: '#8ff7e6',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        opacity: 0.08,
        toneMapped: false,
      });
      shaftMaterials.push(material);
      return {
        offset: new THREE.Vector3((random() - 0.5) * 2.4, (random() - 0.2) * 1.6, 0),
        roll: (i / 5) * Math.PI + random() * 0.4,
        width: 0.8 + random() * 1.2,
        material,
        phase: random() * Math.PI * 2,
      };
    });

    return {
      walls,
      wallMaterial,
      puddles,
      puddleMaterial,
      drip,
      dripMaterial,
      stals,
      rock,
      rockMaterial,
      rocks,
      crystal,
      crystalMaterial,
      crystals,
      clusters,
      clusterMaterials,
      fireflies,
      fireflyMaterial,
      exit: { position: exitPos, tangent: exitTangent, target: exitPos.clone().sub(exitTangent), radius: exitRadius, material: exitMaterial, texture: exitTexture },
      glowTexture,
      glowMaterial,
      mistTexture,
      mist,
      beamTexture,
      shafts,
      shaftMaterials,
    };
  }, [compact]);

  useEffect(
    () => () => {
      [
        assets.walls, assets.wallMaterial, assets.puddles, assets.puddleMaterial, assets.drip, assets.dripMaterial,
        assets.rock, assets.rockMaterial, assets.crystal, assets.crystalMaterial, assets.fireflies, assets.fireflyMaterial,
        assets.exit.material, assets.exit.texture, assets.glowTexture, assets.glowMaterial, assets.mistTexture, assets.beamTexture,
      ].forEach((item) => item.dispose());
      assets.clusterMaterials.forEach((m) => m.dispose());
      assets.mist.forEach((m) => m.material.dispose());
      assets.shaftMaterials.forEach((m) => m.dispose());
    },
    [assets]
  );

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    if (stalRef.current) {
      assets.stals.forEach((item, i) => {
        e.set(item.flip ? Math.PI : 0, 0, item.tilt);
        q.setFromEuler(e);
        s.set(item.width, item.len, item.width);
        m.compose(item.p, q, s);
        stalRef.current.setMatrixAt(i, m);
      });
      stalRef.current.instanceMatrix.needsUpdate = true;
    }
    if (crystalRef.current) {
      assets.crystals.forEach((item, i) => {
        e.set(item.rx, 0, item.rz);
        q.setFromEuler(e);
        m.compose(item.p, q, item.s);
        crystalRef.current.setMatrixAt(i, m);
      });
      crystalRef.current.instanceMatrix.needsUpdate = true;
    }
    if (rockRef.current) {
      assets.rocks.forEach((item, i) => {
        e.set(0, item.ry, 0);
        q.setFromEuler(e);
        s.set(item.s * 1.3, item.s * 0.7, item.s);
        m.compose(item.p, q, s);
        rockRef.current.setMatrixAt(i, m);
      });
      rockRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [assets]);

  const exitRef = useRef(null);
  const shaftGroupRef = useRef(null);
  useLayoutEffect(() => {
    exitRef.current?.lookAt(assets.exit.target);
    shaftGroupRef.current?.lookAt(assets.exit.target);
  }, [assets]);

  useFrame((state, delta) => {
    const dt = animate ? Math.min(delta, 0.05) : 0;
    assets.wallMaterial.uniforms.uTime.value += dt;
    assets.puddleMaterial.uniforms.uTime.value += dt;
    assets.fireflyMaterial.uniforms.uTime.value += dt;
    assets.fireflyMaterial.uniforms.uPixelRatio.value = state.viewport.dpr;
    const t = state.clock.elapsedTime;
    glowRefs.current.forEach((sprite, i) => {
      if (!sprite) return;
      sprite.material.opacity = animate ? 0.85 + 0.15 * Math.sin(t * 1.3 + i * 1.7) : 1;
    });
    mistRefs.current.forEach((sprite, i) => {
      if (!sprite || !animate) return;
      const item = assets.mist[i];
      sprite.position.x = item.p.x + Math.sin(t * 0.15 + item.phase) * 0.6;
    });
    shaftRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const item = assets.shafts[i];
      mesh.material.opacity = animate ? 0.06 + 0.04 * Math.sin(t * 0.7 + item.phase) : 0.08;
    });
  });

  const { exit } = assets;

  return (
    <group>
      <mesh geometry={assets.walls} material={assets.wallMaterial} frustumCulled={false} />
      <mesh geometry={assets.puddles} material={assets.puddleMaterial} frustumCulled={false} />
      <instancedMesh ref={stalRef} args={[assets.drip, assets.dripMaterial, assets.stals.length]} frustumCulled={false} />
      <instancedMesh ref={rockRef} args={[assets.rock, assets.rockMaterial, assets.rocks.length]} frustumCulled={false} />
      <instancedMesh ref={crystalRef} args={[assets.crystal, assets.crystalMaterial, assets.crystals.length]} frustumCulled={false} />
      <points geometry={assets.fireflies} material={assets.fireflyMaterial} frustumCulled={false} />

      {assets.clusters.map((p, i) => (
        <sprite
          key={i}
          ref={(el) => { glowRefs.current[i] = el; }}
          position={[p.x, p.y + 0.2, p.z]}
          scale={[2.4, 2.4, 1]}
          material={assets.clusterMaterials[i]}
        />
      ))}

      {assets.mist.map((item, i) => (
        <sprite
          key={i}
          ref={(el) => { mistRefs.current[i] = el; }}
          position={item.p}
          scale={[item.s[0], item.s[1], 1]}
          material={item.material}
        />
      ))}

      {/* Shafts: long planes reaching from the opening back into the tunnel */}
      <group ref={shaftGroupRef} position={exit.position}>
        {assets.shafts.map((item, i) => (
          <group key={i} position={[item.offset.x, item.offset.y, 0]} rotation-z={item.roll}>
            {/* Bright end (texture top) at the opening, fading toward the camera */}
            <mesh
              ref={(el) => { shaftRefs.current[i] = el; }}
              position={[0, 0, 5.5]}
              rotation-x={-Math.PI / 2}
              material={item.material}
            >
              <planeGeometry args={[item.width, 11]} />
            </mesh>
          </group>
        ))}
      </group>

      <mesh ref={exitRef} position={exit.position} material={exit.material} renderOrder={-1}>
        <circleGeometry args={[exit.radius, 48]} />
      </mesh>
      {/* Bloom just in front of the opening, on the camera's side */}
      <sprite
        position={exit.target.clone().sub(exit.position).multiplyScalar(1.5).add(exit.position)}
        scale={[exit.radius * 2.3, exit.radius * 2.3, 1]}
        material={assets.glowMaterial}
      />
    </group>
  );
}
