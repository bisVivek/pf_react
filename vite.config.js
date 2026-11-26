import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  envPrefix: ['VITE_', 'REACT_APP_'],
  build: {
    outDir: 'build',
    sourcemap: false,
    // The WebGL world chunk (three.js + R3F, ~255 kB gzip) is lazy loaded behind the preloader.
    chunkSizeWarningLimit: 1100,
  },
});
