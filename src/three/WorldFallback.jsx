/*
  Flat illustrated stand in for the 3D world. Shown while the WebGL
  chunk loads and on devices without WebGL. Same palette and
  composition as the scene, so there is no visual jump.
*/
export default function WorldFallback() {
  return (
    <div className="fixed inset-0 z-0 bg-horizon" aria-hidden="true">
      <svg
        className="absolute inset-x-0 bottom-0 h-[70vh] w-full"
        viewBox="0 0 1440 700"
        preserveAspectRatio="xMidYMax slice"
      >
        <path d="M0 330 L180 230 L320 300 L470 190 L620 290 L760 210 L930 300 L1080 200 L1240 290 L1440 230 L1440 420 L0 420 Z" fill="#c6e0d6" />
        <path d="M560 420 L660 330 L700 120 L745 95 L790 140 L820 330 L900 420 Z" fill="#a7b3a0" />
        <path d="M640 330 L700 120 L745 95 L760 170 L730 250 Z" fill="#9fd36b" opacity="0.7" />
        <path d="M480 420 L580 360 L640 420 Z" fill="#9fd36b" />
        <path d="M840 420 L900 370 L980 420 Z" fill="#6fae52" />
        <rect x="0" y="420" width="1440" height="280" fill="#9fd3c9" />
        <rect x="0" y="420" width="1440" height="6" fill="#dfe8cf" />
        <path d="M240 250 L330 250 L300 300 L270 300 Z" fill="#94a092" />
        <rect x="236" y="242" width="98" height="10" rx="5" fill="#a9d67c" />
        <path d="M1110 180 L1220 180 L1185 240 L1150 240 Z" fill="#94a092" />
        <rect x="1105" y="172" width="120" height="10" rx="5" fill="#a9d67c" />
      </svg>
    </div>
  );
}
