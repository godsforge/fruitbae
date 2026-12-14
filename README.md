# Fruitbae Karur — website (React + Vite)

## Run it
```
npm install        # once
npm run dev        # http://localhost:8766
npm run build      # production files in dist/
npm run preview    # serve the built dist/
```

## Where things are
- `src/App.jsx` — page layout, in-page link handling, reveal/parallax effects
- `src/components/` — one component per section (Loader, Nav, Hero, Juices + 3D dialog, Story, Menu, IceCream, Love, Visit, Finale/Footer, Divider, FruitRain)
- `src/data/content.js` — all text, juices, flavours, reviews, menu tiles
- `src/lib/transitions.js` — the juice page transitions (nav clicks + mouse wheel)
- `src/lib/dividers.js` — the juice/fruit section edges
- `src/lib/juice3d.js` — the Three.js 3D glass (hero + juice dialog), loaded on demand
- `src/styles/style.css` — all styles
- `public/` — images, product photos, 3D model (`assets/3d/juice-glass.glb`), served as-is
- `legacy-static/` — the old plain HTML/CSS/JS version, kept for reference

## 3D model
`public/assets/3d/juice-glass.glb` is built by `tools/glass-model.js`
(Glass, Liquid with a "Pour" fill animation, Fruit_* pieces).
To rebuild it: bundle `tools/export-glb.js` with esbuild, open it in a browser, run
`exportGLB()` and save the download over the GLB.
The loading-screen glass picture `public/assets/img/loader-glass.png` is a still of the
same model from `tools/render-loader-glass.js`.
