import * as THREE from 'three';
import { smoothstep } from './journey';

/*
  Time of day per chapter. The journey moves from a misty dawn at the
  water, through bright morning above the clouds, to golden hour at
  the destination. updateAtmosphere() blends the keys for a scroll
  position into `atmo`, which the sky, water, lights, fog, clouds
  and particles read every frame.
*/

const KEYS = [
  { t: 0.0, skyTop: '#a9dbd0', horizon: '#f0ead8', sun: '#ffdcaa', sunIntensity: 1.6, sunDir: [-0.6, 0.42, -0.4], glow: 0.42, hemiSky: '#f4f4e6', hemiGround: '#84b6a3', hemi: 1.25, mist: 0.9 },
  { t: 0.7, skyTop: '#a9dbd0', horizon: '#f0ead8', sun: '#ffdcaa', sunIntensity: 1.6, sunDir: [-0.6, 0.42, -0.4], glow: 0.42, hemiSky: '#f4f4e6', hemiGround: '#84b6a3', hemi: 1.25, mist: 0.9 },
  { t: 1.95, skyTop: '#93d2cc', horizon: '#e7f2ec', sun: '#fff5e4', sunIntensity: 1.9, sunDir: [0.25, 0.8, 0.45], glow: 0.16, hemiSky: '#eefaf3', hemiGround: '#7fb5a5', hemi: 1.35, mist: 0.45 },
  { t: 2.95, skyTop: '#84c4ca', horizon: '#e0eeee', sun: '#f4faff', sunIntensity: 1.8, sunDir: [0.5, 0.7, -0.3], glow: 0.14, hemiSky: '#eaf6f6', hemiGround: '#7aaea6', hemi: 1.35, mist: 0.4 },
  { t: 3.95, skyTop: '#7fcfca', horizon: '#e9f5f0', sun: '#ffffff', sunIntensity: 1.9, sunDir: [0.2, 0.85, 0.3], glow: 0.15, hemiSky: '#f0fbf7', hemiGround: '#7fb5a5', hemi: 1.4, mist: 0.4 },
  { t: 5.0, skyTop: '#b6d6c6', horizon: '#f5dcc0', sun: '#ffc78a', sunIntensity: 1.55, sunDir: [0.72, 0.2, -0.62], glow: 0.55, hemiSky: '#fbe6cf', hemiGround: '#7fae9c', hemi: 1.15, mist: 1.0 },
  { t: 6.0, skyTop: '#b0cfc0', horizon: '#f2cda9', sun: '#ffb574', sunIntensity: 1.4, sunDir: [0.78, 0.12, -0.6], glow: 0.65, hemiSky: '#f9dfc4', hemiGround: '#78a796', hemi: 1.05, mist: 1.0 },
];

const COLOR_FIELDS = ['skyTop', 'horizon', 'sun', 'hemiSky', 'hemiGround'];
const NUMBER_FIELDS = ['sunIntensity', 'glow', 'hemi', 'mist'];

const PREPARED = KEYS.map((key) => {
  const out = { t: key.t, sunDir: new THREE.Vector3(...key.sunDir).normalize() };
  COLOR_FIELDS.forEach((f) => { out[f] = new THREE.Color(key[f]); });
  NUMBER_FIELDS.forEach((f) => { out[f] = key[f]; });
  return out;
});

export const atmo = {
  skyTop: new THREE.Color(),
  horizon: new THREE.Color(),
  sun: new THREE.Color(),
  hemiSky: new THREE.Color(),
  hemiGround: new THREE.Color(),
  sunDir: new THREE.Vector3(),
  sunIntensity: 1,
  glow: 0,
  hemi: 1,
  mist: 0,
};

export function updateAtmosphere(t) {
  let a = PREPARED[0];
  let b = PREPARED[0];
  let k = 0;
  if (t >= PREPARED[PREPARED.length - 1].t) {
    a = PREPARED[PREPARED.length - 1];
    b = a;
  } else {
    for (let i = 0; i < PREPARED.length - 1; i += 1) {
      if (t <= PREPARED[i + 1].t) {
        a = PREPARED[i];
        b = PREPARED[i + 1];
        k = smoothstep(a.t, b.t, t);
        break;
      }
    }
  }
  COLOR_FIELDS.forEach((f) => atmo[f].lerpColors(a[f], b[f], k));
  NUMBER_FIELDS.forEach((f) => { atmo[f] = a[f] + (b[f] - a[f]) * k; });
  atmo.sunDir.lerpVectors(a.sunDir, b.sunDir, k).normalize();
  return atmo;
}

updateAtmosphere(0);
