// small shared helpers
// cache-busting: ?v=<content hash> from vite.config.js, so a re-generated image isn't served stale
export const versioned = p => (__ASSET_V__[p] ? `${p}?v=${__ASSET_V__[p]}` : p);
export const EL = n => versioned(`assets/hd/${n}.webp`);      // real HD fruit / ice-cream cut-outs
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pad2 = n => String(n).padStart(2, '0');

// seeded random so generated decorations are the same on every render
export const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// restart a CSS animation class on an element
export const replayClass = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
