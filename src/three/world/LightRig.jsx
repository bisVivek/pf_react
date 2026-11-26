import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { atmo } from '../atmosphere';

/*
  Lights that follow the atmosphere: hemisphere sky/ground tints, a
  sun that swings from dawn to golden hour, and (on capable devices)
  soft shadows from the sun onto the island.
*/
export default function LightRig({ shadows = false }) {
  const hemiRef = useRef(null);
  const sunRef = useRef(null);

  useFrame(() => {
    const hemi = hemiRef.current;
    const sun = sunRef.current;
    if (hemi) {
      hemi.color.copy(atmo.hemiSky);
      hemi.groundColor.copy(atmo.hemiGround);
      hemi.intensity = atmo.hemi;
    }
    if (sun) {
      sun.color.copy(atmo.sun);
      sun.intensity = atmo.sunIntensity;
      sun.position.copy(atmo.sunDir).multiplyScalar(34);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} intensity={1.35} />
      <directionalLight
        ref={sunRef}
        intensity={1.7}
        position={[9, 14, 10]}
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={6}
        shadow-camera-far={70}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={16}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0015}
      />
      <ambientLight intensity={0.14} />
    </>
  );
}
