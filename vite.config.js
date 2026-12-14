import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Static files (images, the 3D model) live in public/ and are served from the site root,
// so paths like "assets/hd/kiwi.webp" work the same as on the old static site.
export default defineConfig({
  plugins: [react()],
  base: './',
  assetsInclude: ['**/*.glb'],
  server: { port: 8766 },
  build: { chunkSizeWarningLimit: 700 }      // the 3D viewer (Three.js) is its own lazy-loaded chunk
});
