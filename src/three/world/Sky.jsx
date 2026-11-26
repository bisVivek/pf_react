import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD } from '../palette';
import { atmo } from '../atmosphere';

/*
  Gradient sky dome with soft horizontal cloud bands painted in the
  shader and a sun glow that follows the atmosphere's time of day.
  It tracks the camera so it never clips.
*/
export default function Sky() {
  const ref = useRef(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: new THREE.Color(WORLD.skyTop) },
          uHorizon: { value: new THREE.Color(WORLD.horizon) },
          uSunColor: { value: new THREE.Color('#fff3dc') },
          uSunDir: { value: new THREE.Vector3(0.35, 0.3, -1).normalize() },
          uGlow: { value: 0.2 },
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uHorizon;
          uniform vec3 uSunColor;
          uniform vec3 uSunDir;
          uniform float uGlow;
          uniform float uTime;
          varying vec3 vDir;

          void main() {
            vec3 dir = normalize(vDir);
            float h = smoothstep(-0.02, 0.62, dir.y);
            vec3 color = mix(uHorizon, uTop, pow(h, 0.85));

            // Painterly horizontal streak bands, warped so they read as wisps.
            float azimuth = atan(dir.z, dir.x);
            float warp = sin(azimuth * 3.0 + dir.y * 9.0 + uTime * 0.02) * 0.045
                       + sin(azimuth * 7.0 - dir.y * 14.0 - uTime * 0.013) * 0.022;
            float y = dir.y + warp;
            float bands = smoothstep(0.55, 1.0, sin(y * 34.0 + sin(azimuth * 2.0) * 1.6) * 0.5 + 0.5)
                        + smoothstep(0.72, 1.0, sin(y * 13.0 + 2.1 + sin(azimuth * 3.4) * 1.1) * 0.5 + 0.5) * 0.8;
            float bandZone = smoothstep(0.05, 0.16, dir.y) * (1.0 - smoothstep(0.34, 0.6, dir.y));
            color = mix(color, mix(uHorizon, vec3(1.0), 0.72), clamp(bands, 0.0, 1.0) * bandZone * 0.5);

            float sunDot = max(dot(dir, uSunDir), 0.0);
            color += uSunColor * pow(sunDot, 16.0) * (0.14 + uGlow * 0.35);
            color += uSunColor * pow(sunDot, 3.0) * uGlow * 0.16;

            gl_FragColor = vec4(color, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera }, delta) => {
    if (ref.current) ref.current.position.copy(camera.position);
    const u = material.uniforms;
    u.uTime.value += Math.min(delta, 0.05);
    u.uTop.value.copy(atmo.skyTop);
    u.uHorizon.value.copy(atmo.horizon);
    u.uSunColor.value.copy(atmo.sun);
    u.uSunDir.value.copy(atmo.sunDir);
    u.uGlow.value = atmo.glow;
  });

  return (
    <mesh ref={ref} material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[180, 32, 16]} />
    </mesh>
  );
}
