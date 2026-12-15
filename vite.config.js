import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

// Static files (images, the 3D model) live in public/ and are served from the site root,
// so paths like "assets/hd/kiwi.webp" work the same as on the old static site.

// Re-generated images keep their file names, and browsers cache /assets for a day (render.yaml). So each
// cut-out gets a short content hash that src/lib/util.js appends as ?v=… — a changed image gets a new URL
// and shows straight away, an unchanged one stays cached.
const versions = {};
for (const dir of ['hd', 'juices']) {
  for (const f of readdirSync(`public/assets/${dir}`)) {
    if (!f.endsWith('.webp')) continue;
    versions[`assets/${dir}/${f}`] = createHash('md5').update(readFileSync(`public/assets/${dir}/${f}`)).digest('hex').slice(0, 8);
  }
}

export default defineConfig({
  plugins: [react()],
  base: './',
  assetsInclude: ['**/*.glb'],
  define: { __ASSET_V__: JSON.stringify(versions) },
  server: { port: 8766 },
  build: { chunkSizeWarningLimit: 700 }      // the 3D viewer (Three.js) is its own lazy-loaded chunk
});
