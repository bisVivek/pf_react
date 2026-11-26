import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD } from '../palette';
import { atmo } from '../atmosphere';

const WHITE = new THREE.Color('#ffffff');

/*
  Milky jade water. Depth tint, slow swells, a wobbling reflection of
  the monolith, ripple glints, soft darker patches under the surface,
  and a golden glitter path that follows the sun's azimuth, warming
  as the journey reaches golden hour. Tinted by the atmosphere and
  melted into the sky by the scene fog.
*/
export default function Water({ animate = true }) {
  const material = useMemo(() => {
    const uniforms = THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uNear: { value: new THREE.Color(WORLD.waterNear) },
        uFar: { value: new THREE.Color(WORLD.waterFar) },
        uReflect: { value: new THREE.Color(WORLD.waterReflect) },
        uSparkle: { value: new THREE.Color(WORLD.waterSparkle) },
        uSunColor: { value: new THREE.Color('#ffd9a0') },
        uSunAzimuth: { value: new THREE.Vector2(0, -1) },
        uGlow: { value: 0.2 },
        uTint: { value: new THREE.Color('#ffffff') },
      },
    ]);

    return new THREE.ShaderMaterial({
      uniforms,
      fog: true,
      vertexShader: /* glsl */ `
        #include <fog_pars_vertex>
        varying vec3 vWorld;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          vec4 mvPosition = viewMatrix * world;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uNear;
        uniform vec3 uFar;
        uniform vec3 uReflect;
        uniform vec3 uSparkle;
        uniform vec3 uSunColor;
        uniform vec2 uSunAzimuth;
        uniform float uGlow;
        uniform vec3 uTint;
        varying vec3 vWorld;
        #include <fog_pars_fragment>

        void main() {
          float dist = length(vWorld.xz - cameraPosition.xz);
          vec3 color = mix(uNear, uFar, smoothstep(5.0, 60.0, dist)) * uTint;

          float swell = sin(vWorld.x * 0.16 + uTime * 0.22) * cos(vWorld.z * 0.2 - uTime * 0.18);
          color *= 1.0 + swell * 0.02;

          // Soft darker shapes drifting under the surface.
          float shade = sin(vWorld.x * 0.09 + uTime * 0.03) * sin(vWorld.z * 0.075 - uTime * 0.024)
                      + sin((vWorld.x + vWorld.z) * 0.05 + uTime * 0.02) * 0.6;
          color *= 1.0 - smoothstep(0.55, 1.5, shade) * 0.075;

          // Wobbling reflection column of the monolith.
          float wobble = sin(vWorld.z * 2.6 + uTime * 1.3) * 0.16 + sin(vWorld.z * 5.1 - uTime * 1.9) * 0.07;
          float column = exp(-pow((vWorld.x + wobble) / 2.1, 2.0));
          float span = smoothstep(-0.5, 1.5, vWorld.z) * (1.0 - smoothstep(5.0, 14.0, vWorld.z));
          color = mix(color, uReflect * uTint, column * span * 0.28);

          float r = length(vWorld.xz);
          color *= 1.0 - 0.08 * exp(-pow((r - 6.6) / 1.3, 2.0));

          // Ripple glints.
          float ripple = sin(vWorld.x * 1.1 + uTime * 0.65 + sin(vWorld.z * 0.9 + uTime * 0.5) * 1.6)
                       * sin(vWorld.z * 1.6 - uTime * 0.55);
          float glint = smoothstep(0.88, 1.0, ripple * 0.5 + 0.5) * (1.0 - smoothstep(8.0, 45.0, dist));
          color = mix(color, uSparkle, glint * 0.3);

          // Glitter path toward the sun, strongest at golden hour.
          vec2 toFrag = normalize(vWorld.xz - cameraPosition.xz);
          float onPath = pow(max(dot(toFrag, uSunAzimuth), 0.0), 18.0);
          float pathGlint = smoothstep(0.78, 1.0, ripple * 0.5 + 0.5) * onPath * smoothstep(60.0, 10.0, dist);
          color += uSunColor * pathGlint * uGlow * 1.3;
          color = mix(color, uSunColor, onPath * uGlow * 0.12 * smoothstep(70.0, 16.0, dist));

          vec3 viewDir = normalize(cameraPosition - vWorld);
          float fresnel = pow(1.0 - max(viewDir.y, 0.0), 3.0);
          color = mix(color, uFar * uTint * 1.04, fresnel * 0.4);

          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `,
    });
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    const u = material.uniforms;
    if (animate) u.uTime.value += Math.min(delta, 0.05);
    u.uSunColor.value.copy(atmo.sun);
    u.uGlow.value = atmo.glow;
    u.uTint.value.copy(atmo.horizon).multiplyScalar(1 / 0.93).lerp(WHITE, 0.55);
    const d = atmo.sunDir;
    const len = Math.hypot(d.x, d.z) || 1;
    u.uSunAzimuth.value.set(d.x / len, d.z / len);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} material={material} renderOrder={-5}>
      <planeGeometry args={[420, 420, 1, 1]} />
    </mesh>
  );
}
