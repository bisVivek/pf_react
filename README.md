# pf_react — Vivek Bisht's portfolio

A cinematic, scroll driven portfolio told as a journey through a 3D mountain world: a standing stone island in misty water, a climb above the cloud sea, a flight through a floating archipelago of projects, and a golden hour descent to the contact section.

**Live chapters**

1. The beginning — hero over the monolith island
2. The journey — story and numbers above the clouds
3. The experience — career trail with camps and elevation markers
4. Selected work — a pinned 3D flyover between four project islands
5. My toolkit — skills over a rotating particle lattice
6. The destination — contact at golden hour

## Stack

- React 19 + Vite
- Three.js + React Three Fiber (procedural world: no model files, everything generated in code)
- GSAP ScrollTrigger + Lenis smooth scrolling
- Tailwind CSS
- Optional AI terminal assistant (Ctrl+K), powered by Cerebras when `VITE_CEREBRAS_API_KEY` is set

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in build/
npm run preview  # serve the production build
```

Site content lives in `src/data/` (`portfolioData.js`, `journeyContent.js`, `projectMeta.js`, `projectDetailsData.js`). The 3D world lives in `src/three/`.

Deploying to a static host needs an SPA fallback so deep links like `/projects/zofanso` work (Netlify: `_redirects` with `/* /index.html 200`; Vercel: a rewrite to `/index.html`).

## Performance and accessibility

- Device tiers: fewer particles, lighter scenes and no shadows on mobile
- WebGL chunk is lazy loaded behind the preloader; a flat illustrated fallback renders where WebGL is unavailable
- `prefers-reduced-motion` is respected throughout

## Credits

Built on the MIT licensed [motionfolio](https://github.com/zickrian/Portfolio-dev) starter by Firdaus Zickrian (see `LICENSE`), heavily reworked: the 3D world, chapter system, camera rig, particle formations and section designs are custom. Design rules follow [ai-design-skills](https://github.com/elayadesign/ai-design-skills).

## License

MIT
