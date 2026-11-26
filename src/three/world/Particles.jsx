import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { journey, particleMorph } from '../journey';
import { formationFrame, ridgeHeight, ridgeScale, RIDGE_Z, workStops } from '../formation';
import { fbm, seeded } from './geometry';

/*
  GPU particle system. Each particle carries its place in every
  formation as attributes; the vertex shader blends between them, so
  morphing costs nothing on the CPU.

    0 motes        drifting light over the hero water
    1 terrain      a flowing dotted landscape      (The journey)
    2 waves        a rolling sheet                 (journey → experience)
    3 ridge        layered mountain silhouettes    (The experience)
    4 archipelago  halos around the work islands   (Selected work)
    5 lattice      a slowly turning geometric web  (My toolkit)
    6 trails       glowing orbits around the stone (The destination)
    7 motes        home again

  Between formations particles scatter and reform; fast scrolling
  shakes them loose; they part around the cursor.
*/

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uAspect;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uVelocity;
  uniform vec2 uMouse;
  uniform vec3 uColors[8];
  uniform vec3 uGeoCenter;

  attribute vec3 aTerrain;
  attribute vec3 aWave;
  attribute vec3 aRidge;
  attribute vec3 aArch;
  attribute vec3 aLattice;
  attribute vec3 aTrail; // x: base angle, y: radius, z: height
  attribute vec4 aRand;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlow;

  vec3 motes() {
    vec3 p = position;
    float phase = aRand.y * 6.2831;
    p.y += sin(uTime * 0.35 + phase) * 0.45;
    p.x += cos(uTime * 0.22 + aRand.z * 6.2831) * 0.35;
    p.z += sin(uTime * 0.18 + phase) * 0.25;
    return p;
  }
  vec3 terrain() {
    vec3 p = aTerrain;
    p.y += sin(p.x * 0.55 + uTime * 0.8) * 0.22 + cos(p.z * 0.8 + uTime * 0.6) * 0.16;
    return p;
  }
  vec3 waves() {
    vec3 p = aWave;
    p.y += sin(p.x * 0.65 - uTime * 1.05) * 0.6 + sin(p.z * 1.2 + p.x * 0.35 - uTime * 0.8) * 0.28;
    return p;
  }
  vec3 ridge() {
    vec3 p = aRidge;
    p.y += sin(uTime * 0.6 + aRand.x * 6.2831) * 0.03;
    return p;
  }
  vec3 arch() {
    vec3 p = aArch;
    float phase = aRand.z * 6.2831;
    p.y += sin(uTime * 0.5 + phase) * 0.35;
    p.x += cos(uTime * 0.3 + phase) * 0.25;
    return p;
  }
  vec3 lattice() {
    float a = uTime * 0.1;
    float c = cos(a);
    float s = sin(a);
    vec3 q = aLattice - uGeoCenter;
    vec3 p = uGeoCenter + vec3(q.x * c - q.z * s, q.y + sin(uTime * 0.6 + aRand.x * 6.2831) * 0.05, q.x * s + q.z * c);
    return p;
  }
  vec3 trails() {
    float a = aTrail.x + uTime * (0.1 + aRand.z * 0.12);
    float r = aTrail.y + sin(uTime * 0.4 + aRand.y * 6.2831) * 0.3;
    float y = aTrail.z + sin(a * 2.0) * 0.5;
    return vec3(cos(a) * r, y, sin(a) * r);
  }

  vec3 shapeAt(float i) {
    if (i < 0.5) return motes();
    if (i < 1.5) return terrain();
    if (i < 2.5) return waves();
    if (i < 3.5) return ridge();
    if (i < 4.5) return arch();
    if (i < 5.5) return lattice();
    if (i < 6.5) return trails();
    return motes();
  }
  vec3 colorAt(float i) { return uColors[int(min(i, 7.0))]; }
  float glowAt(float i) {
    if (i < 0.5 || i > 6.5) return 1.0;      // motes
    if (i > 3.5 && i < 4.5) return 1.25;     // archipelago halo
    if (i > 5.5 && i < 6.5) return 1.8;      // golden trails
    return 0.0;
  }

  void main() {
    float m = clamp(uMorph, 0.0, 7.0);
    float i0 = floor(m);
    float i1 = min(i0 + 1.0, 7.0);
    float f = m - i0;
    float local = clamp((f - aRand.w * 0.3) / 0.7, 0.0, 1.0);
    float e = local * local * (3.0 - 2.0 * local);

    vec3 p = mix(shapeAt(i0), shapeAt(i1), e);

    float burst = sin(3.14159 * e);
    vec3 scatter = (aRand.xyz - 0.5) * vec3(7.0, 5.0, 7.0);
    p += scatter * burst * 0.55;
    p.y += burst * 1.2 * aRand.y;

    // Fast scrolling shakes particles loose.
    p += (aRand.zxy - 0.5) * uVelocity * (1.2 + aRand.w);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 d = ndc - uMouse;
    d.x *= uAspect;
    float dist = length(d);
    float push = smoothstep(0.3, 0.0, dist);
    vec2 dir = d / max(dist, 0.0001);
    dir.x /= uAspect;
    gl_Position.xy += dir * push * 0.08 * gl_Position.w;

    float depth = -mv.z;
    float glow = mix(glowAt(i0), glowAt(i1), e);
    vGlow = glow;
    float size = mix(1.7, 1.1 + glow * 0.55, step(0.01, glow)) * (0.6 + aRand.x * 0.8);
    gl_PointSize = min(uSize * size * uPixelRatio * (12.0 / max(depth, 0.5)), 20.0 * uPixelRatio);

    vColor = mix(colorAt(i0), colorAt(i1), e);
    vAlpha = (0.6 + aRand.y * 0.4)
      * (0.75 + glow * 0.25)
      * smoothstep(0.6, 2.5, depth)
      * (1.0 - smoothstep(48.0, 85.0, depth));
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.12, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.45 * min(vGlow, 2.0);
    float a = (core + halo) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * (1.0 + vGlow * 0.25), min(a, 1.0));
    #include <colorspace_fragment>
  }
`;

const COLORS = ['#ffffff', '#24594f', '#2f8a84', '#1d3d31', '#fff4df', '#35817a', '#ffc98c', '#ffffff'];

export default function Particles({ count, pointSize, tier, animate = true }) {
  const { geometry, material } = useMemo(() => {
    const random = seeded(99);
    const frame = formationFrame(tier);
    const { center, width, geoCenter, geoRadius } = frame;
    const stops = workStops(tier);

    const motes = new Float32Array(count * 3);
    const terrain = new Float32Array(count * 3);
    const wave = new Float32Array(count * 3);
    const ridge = new Float32Array(count * 3);
    const arch = new Float32Array(count * 3);
    const lattice = new Float32Array(count * 3);
    const trail = new Float32Array(count * 3);
    const rand = new Float32Array(count * 4);

    const side = Math.ceil(Math.sqrt(count));
    const rScale = ridgeScale(width);
    const golden = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;

      motes[i3] = -24 + random() * 48;
      motes[i3 + 1] = 0.6 + random() * 15;
      motes[i3 + 2] = -28 + random() * 40;

      const gx = i % side;
      const gz = Math.floor(i / side);
      const tx = (gx / (side - 1) - 0.5) * width + (random() - 0.5) * 0.06;
      const tz = (gz / (side - 1) - 0.5) * width * 0.7;
      terrain[i3] = center.x + tx;
      terrain[i3 + 1] = center.y - 2.4 + fbm(tx * 0.22 + 3, 0, tz * 0.22, 4) * 3.4;
      terrain[i3 + 2] = center.z + tz;

      wave[i3] = center.x + (random() - 0.5) * width * 1.5;
      wave[i3 + 1] = center.y - 0.8;
      wave[i3 + 2] = center.z + (random() - 0.5) * 8;

      const layer = Math.floor(random() * 3);
      const rx = (random() - 0.5) * width * 1.35;
      const h = ridgeHeight(rx * rScale, layer) * (frame.compact ? 0.8 : 1);
      ridge[i3] = center.x + rx;
      ridge[i3 + 1] = center.y - 3.2 + h * (1 - random() ** 2.6);
      ridge[i3 + 2] = center.z + RIDGE_Z[layer] + (random() - 0.5) * 0.5;

      // Halo ring around one of the four work islands.
      const stop = stops[i % stops.length];
      const aAngle = random() * Math.PI * 2;
      const aRadius = 3.6 + random() * 3.2;
      arch[i3] = stop.island.x + Math.cos(aAngle) * aRadius;
      arch[i3 + 1] = stop.island.y + 0.5 + (random() - 0.5) * 3.4;
      arch[i3 + 2] = stop.island.z + Math.sin(aAngle) * aRadius;

      // Fibonacci sphere plus two rings: a turning geometric web.
      if (i % 4 === 0) {
        const ringAngle = random() * Math.PI * 2;
        const which = i % 8 === 0 ? 1.45 : 1.75;
        lattice[i3] = geoCenter.x + Math.cos(ringAngle) * geoRadius * which;
        lattice[i3 + 1] = geoCenter.y + (i % 8 === 0 ? 0.4 : -0.3);
        lattice[i3 + 2] = geoCenter.z + Math.sin(ringAngle) * geoRadius * which;
      } else {
        const k = (i + 0.5) / count;
        const y = 1 - 2 * k;
        const rr = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        lattice[i3] = geoCenter.x + Math.cos(theta) * rr * geoRadius;
        lattice[i3 + 1] = geoCenter.y + y * geoRadius;
        lattice[i3 + 2] = geoCenter.z + Math.sin(theta) * rr * geoRadius;
      }

      trail[i3] = random() * Math.PI * 2;
      trail[i3 + 1] = 5.5 + random() * 6.5;
      trail[i3 + 2] = 2.2 + random() * 8.5;

      rand[i * 4] = random();
      rand[i * 4 + 1] = random();
      rand[i * 4 + 2] = random();
      rand[i * 4 + 3] = random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(motes, 3));
    geo.setAttribute('aTerrain', new THREE.BufferAttribute(terrain, 3));
    geo.setAttribute('aWave', new THREE.BufferAttribute(wave, 3));
    geo.setAttribute('aRidge', new THREE.BufferAttribute(ridge, 3));
    geo.setAttribute('aArch', new THREE.BufferAttribute(arch, 3));
    geo.setAttribute('aLattice', new THREE.BufferAttribute(lattice, 3));
    geo.setAttribute('aTrail', new THREE.BufferAttribute(trail, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 4));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uAspect: { value: 1 },
        uPixelRatio: { value: 1 },
        uSize: { value: pointSize },
        uOpacity: { value: 1 },
        uVelocity: { value: 0 },
        uMouse: { value: new THREE.Vector2(9, 9) },
        uColors: { value: COLORS.map((c) => new THREE.Color(c)) },
        uGeoCenter: { value: geoCenter.clone() },
      },
      vertexShader,
      fragmentShader,
    });

    return { geometry: geo, material: mat };
  }, [count, pointSize, tier]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame((state, delta) => {
    const u = material.uniforms;
    const dt = Math.min(delta, 0.05);
    if (animate) u.uTime.value += dt;
    u.uMorph.value = particleMorph(journey.smoothT);
    u.uVelocity.value = animate ? Math.min(journey.velocity, 1.4) : 0;
    u.uAspect.value = state.size.width / Math.max(1, state.size.height);
    u.uPixelRatio.value = state.viewport.dpr;

    const target = journey.mouse.active ? journey.mouse : { x: 9, y: 9 };
    const k = 1 - Math.exp(-dt * 6);
    u.uMouse.value.x += (target.x - u.uMouse.value.x) * k;
    u.uMouse.value.y += (target.y - u.uMouse.value.y) * k;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />;
}
