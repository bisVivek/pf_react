import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ─────────────────────────────────────────────────────────────
   Procedural geometry for the mountain world. Everything is
   generated once at load: no model files to download.
   ───────────────────────────────────────────────────────────── */

const perlin = new ImprovedNoise();

export function fbm(x, y, z, octaves = 4) {
  let amplitude = 0.5;
  let frequency = 1;
  let sum = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += amplitude * perlin.noise(x * frequency, y * frequency, z * frequency);
    frequency *= 2;
    amplitude *= 0.5;
  }
  return sum;
}

/** Deterministic pseudo random generator so the world looks the same on every visit. */
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

function paint(geometry, colorAt) {
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const colors = new Float32Array(position.count * 3);
  const c = new THREE.Color();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i);
    colorAt(p, n, c);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/* ── Peaks ─────────────────────────────────────────────────── */
export function makePeak({
  radius,
  height,
  seed = 1,
  radial = 40,
  rings = 28,
  crag = 0.32,
  palette,
  moss = true,
}) {
  const geometry = new THREE.ConeGeometry(radius, height, radial, rings, true);
  geometry.translate(0, height / 2 - 0.35, 0);

  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i);
    const h = Math.min(1, Math.max(0, (v.y + 0.35) / height));
    const angle = Math.atan2(v.z, v.x);
    const r = Math.hypot(v.x, v.z);
    const n = fbm(v.x * 0.32 + seed * 7.1, v.y * 0.32, v.z * 0.32 + seed * 3.3, 5);
    const ridge = Math.abs(perlin.noise(Math.cos(angle) * 2.2 + seed, v.y * 0.55, Math.sin(angle) * 2.2));
    const bulge = 1 + 0.28 * Math.sin(h * Math.PI);
    const nr = Math.max(0, r * bulge * (1 + n * crag) - ridge * radius * 0.16 * (1 - h));
    v.x = Math.cos(angle) * nr;
    v.z = Math.sin(angle) * nr;
    v.y += n * height * 0.05;
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();

  const stone = new THREE.Color(palette.stone);
  const dark = new THREE.Color(palette.stoneDark);
  const mossColor = new THREE.Color(palette.moss);
  const mossDeep = new THREE.Color(palette.mossDeep);
  return paint(geometry, (p, nrm, c) => {
    const h = Math.min(1, Math.max(0, p.y / height));
    c.copy(dark).lerp(stone, smooth(0, 0.55, h));
    if (moss) {
      const patch = fbm(p.x * 0.8 + seed, p.y * 0.8, p.z * 0.8, 3);
      const amount = smooth(0.18, 0.55, nrm.y + patch * 0.9) * (1 - smooth(0.82, 1, h) * 0.5);
      c.lerp(patch > 0 ? mossColor : mossDeep, amount);
    }
  });
}

/* ── Low island mound around the central peak ─────────────── */
export function makeShore({ radius = 7, palette }) {
  const geometry = new THREE.SphereGeometry(radius, 64, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  geometry.scale(1, 0.12, 1);
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i);
    const n = fbm(v.x * 0.45, 0, v.z * 0.45, 4);
    const edge = 1 + n * 0.22;
    v.x *= edge;
    v.z *= edge;
    v.y = v.y * (1 + n * 0.8) - 0.12;
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();

  const shore = new THREE.Color(palette.shore);
  const mossColor = new THREE.Color(palette.moss);
  const mossDeep = new THREE.Color(palette.mossDeep);
  return paint(geometry, (p, _n, c) => {
    const patch = fbm(p.x * 0.6 + 4, 0, p.z * 0.6, 3);
    c.copy(shore).lerp(patch > 0 ? mossColor : mossDeep, smooth(0.05, 0.4, p.y + patch * 0.4));
  });
}

/* ── Boulders ──────────────────────────────────────────────── */
export function makeBoulder({ palette, seed = 3 }) {
  const geometry = new THREE.DodecahedronGeometry(1, 1);
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i);
    const n = fbm(v.x * 1.3 + seed, v.y * 1.3, v.z * 1.3, 3);
    v.multiplyScalar(1 + n * 0.35);
    v.y *= 0.72;
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  const stone = new THREE.Color(palette.stone);
  const mossColor = new THREE.Color(palette.moss);
  return paint(geometry, (_p, nrm, c) => {
    c.copy(stone).lerp(mossColor, smooth(0.35, 0.75, nrm.y));
  });
}

/* ── Floating islands ──────────────────────────────────────── */
export function makeFloatingIsland({ radius = 1.6, depth = 2.6, palette, seed = 5 }) {
  const rock = new THREE.ConeGeometry(radius, depth, 22, 7);
  rock.rotateX(Math.PI);
  rock.translate(0, -depth / 2, 0);
  const rp = rock.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < rp.count; i += 1) {
    v.fromBufferAttribute(rp, i);
    const n = fbm(v.x * 0.9 + seed, v.y * 0.9, v.z * 0.9, 3);
    const k = 1 + n * 0.45;
    v.x *= k;
    v.z *= k;
    v.y += n * 0.25;
    rp.setXYZ(i, v.x, v.y, v.z);
  }
  rock.computeVertexNormals();
  const rockA = new THREE.Color(palette.islandRock);
  const rockB = new THREE.Color(palette.stoneDark);
  paint(rock, (p, _n, c) => {
    c.copy(rockB).lerp(rockA, smooth(-depth, 0, p.y));
  });

  const top = new THREE.SphereGeometry(radius * 1.04, 24, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  top.scale(1, 0.22, 1);
  const tp = top.attributes.position;
  for (let i = 0; i < tp.count; i += 1) {
    v.fromBufferAttribute(tp, i);
    const n = fbm(v.x * 1.1 + seed * 2, 0, v.z * 1.1, 3);
    v.y *= 1 + n;
    tp.setXYZ(i, v.x, v.y, v.z);
  }
  top.computeVertexNormals();
  const grass = new THREE.Color(palette.islandGrass);
  const mossDeep = new THREE.Color(palette.mossDeep);
  paint(top, (p, _n, c) => {
    const patch = fbm(p.x * 1.4 + seed, 0, p.z * 1.4, 2);
    c.copy(grass).lerp(mossDeep, smooth(-0.1, 0.35, patch));
  });

  const merged = mergeGeometries([rock, top]);
  rock.dispose();
  top.dispose();
  return merged;
}

/* ── Smooth standing-stone monolith ────────────────────────── */
export function makeMonolith({ height = 11, radius = 2.3, seed = 2, palette }) {
  const profile = [];
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    const h = i / steps;
    // Wide foot, slight belly, rounded taper to a soft tip.
    const r = radius * (0.92 + 0.22 * Math.sin(h * Math.PI * 0.9)) * (1 - h * 0.62) * (1 - smooth(0.93, 1, h) * 0.75);
    profile.push(new THREE.Vector2(Math.max(r, 0.045), h * height - 0.4));
  }
  const geometry = new THREE.LatheGeometry(profile, 42);

  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i);
    const angle = Math.atan2(v.z, v.x);
    const wobble = fbm(Math.cos(angle) * 1.4 + seed, v.y * 0.16, Math.sin(angle) * 1.4, 4);
    const k = 1 + wobble * 0.14;
    v.x *= k;
    v.z *= k * (1 + 0.1 * Math.sin(angle * 2 + seed));
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();

  const light = new THREE.Color(palette.monolith);
  const dark = new THREE.Color(palette.monolithDark);
  const streak = new THREE.Color(palette.monolithStreak);
  return paint(geometry, (p, nrm, c) => {
    const h = Math.min(1, Math.max(0, (p.y + 0.4) / height));
    const bands = fbm(p.x * 0.5, p.y * 0.85 + seed * 3, p.z * 0.5, 3);
    c.copy(dark).lerp(light, smooth(0.04, 0.5, h) * 0.75 + 0.25 + bands * 0.12);
    // Faint green weathering streaks running down the faces.
    const wet = smooth(0.25, 0.75, Math.abs(fbm(p.x * 1.6, p.y * 0.22, p.z * 1.6, 2)) * 1.6) * (1 - h * 0.7);
    c.lerp(streak, wet * 0.35 * smooth(0.1, 0.35, nrm.y + 0.5));
  });
}

/* ── Bare tree silhouette ──────────────────────────────────── */
export function makeDeadTree(seed = 11) {
  const random = seeded(seed);
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.035, 0.07, 1.25, 5);
  trunk.translate(0, 0.62, 0);
  parts.push(trunk);
  const count = 4 + Math.floor(random() * 2);
  for (let i = 0; i < count; i += 1) {
    const length = 0.4 + random() * 0.5;
    const branch = new THREE.CylinderGeometry(0.012, 0.03, length, 4);
    branch.translate(0, length / 2, 0);
    branch.rotateZ(0.7 + random() * 0.7);
    branch.rotateY(random() * Math.PI * 2);
    branch.translate(0, 0.5 + random() * 0.65, 0);
    parts.push(branch);
  }
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

/* ── Soft fish silhouette texture ──────────────────────────── */
export function makeFishTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.filter = 'blur(7px)';
  ctx.fillStyle = 'rgba(24,52,46,0.9)';
  // Body
  ctx.beginPath();
  ctx.ellipse(118, 64, 74, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail
  ctx.beginPath();
  ctx.moveTo(180, 64);
  ctx.lineTo(236, 36);
  ctx.lineTo(224, 64);
  ctx.lineTo(236, 92);
  ctx.closePath();
  ctx.fill();
  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(96, 46);
  ctx.lineTo(118, 18);
  ctx.lineTo(136, 44);
  ctx.closePath();
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ── Low poly pine ─────────────────────────────────────────── */
export function makePine() {
  const lower = new THREE.ConeGeometry(0.42, 0.95, 7);
  lower.translate(0, 0.75, 0);
  const upper = new THREE.ConeGeometry(0.3, 0.75, 7);
  upper.translate(0, 1.22, 0);
  const trunk = new THREE.CylinderGeometry(0.05, 0.07, 0.4, 5);
  trunk.translate(0, 0.2, 0);
  const merged = mergeGeometries([lower, upper, trunk]);
  lower.dispose();
  upper.dispose();
  trunk.dispose();
  return merged;
}

/* ── Soft cloud texture drawn on a canvas ──────────────────── */
export function makeCloudTexture(seed = 1) {
  const random = seeded(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < 9; i += 1) {
    const x = 40 + random() * 176;
    const y = 52 + random() * 30;
    const r = 26 + random() * 34;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, 'rgba(255,255,255,0.85)');
    gradient.addColorStop(0.55, 'rgba(255,255,255,0.35)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
