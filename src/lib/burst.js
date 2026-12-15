/* Fruit burst — tap or click anything carrying data-fruits="name,name,…" and a handful of that
   product's fruit pops out of the tap point, spins up, arcs over and falls away.
   Names are HD cut-outs in assets/hd (see EL); anything containing a "/" is used as an image path. */
import { EL, reduceMotion } from './util.js';

const COUNT = 9, MAX_LIVE = 40;
// thrown by a click anywhere else on the home screen
export const ICE = 'assets/img/ice-cube.webp';
const MIXED = ['strawberry', 'orange-slice', 'lime', 'cherry', 'kiwi', 'watermelon', 'mango', 'grapes', 'pineapple'];
let layer = null, live = 0;

function getLayer() {
  if (layer && layer.isConnected) return layer;
  layer = document.createElement('div');
  layer.className = 'fburst';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  return layer;
}

export function fruitBurst(x, y, fruits) {
  if (reduceMotion || !fruits.length || live > MAX_LIVE) return;
  const host = getLayer();
  const small = innerWidth < 700;
  for (let i = 0; i < COUNT; i++) {
    const name = fruits[i % fruits.length];
    const img = document.createElement('img');
    img.src = name.includes('/') ? name : EL(name);
    img.alt = '';
    const size = (small ? 34 : 46) + Math.random() * (small ? 22 : 30);
    // launch: mostly upward, fanned left/right; then gravity pulls it down past the start point
    const ang = (-90 + (i - (COUNT - 1) / 2) * (150 / COUNT) + (Math.random() - .5) * 14) * Math.PI / 180;
    const speed = (small ? 150 : 210) + Math.random() * 120;
    const vx = Math.cos(ang) * speed, vy = Math.sin(ang) * speed;
    const g = 620, T = 1.05 + Math.random() * .35, spin = (Math.random() - .5) * 900;
    const frames = [];
    for (let k = 0; k <= 12; k++) {
      const t = (k / 12) * T;
      const s = k === 0 ? .2 : k === 1 ? 1.15 : 1;
      frames.push({
        transform: `translate(${(vx * t).toFixed(1)}px, ${(vy * t + .5 * g * t * t).toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scale(${s})`,
        opacity: k > 9 ? (12 - k) / 3 : 1
      });
    }
    img.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px`;
    host.appendChild(img); live++;
    const anim = img.animate(frames, { duration: T * 1000, easing: 'linear', delay: i * 18, fill: 'backwards' });
    anim.onfinish = anim.oncancel = () => { img.remove(); live--; };
  }
}

// one listener for the whole page; fires before the click opens a dialog, so the burst shows over it
export function installFruitBurst() {
  const onDown = e => {
    if (e.button > 0 || !e.target.closest) return;
    // never while grabbing a 3D glass to turn it, closing a view, typing, or during the loading screen
    if (e.target.closest('canvas, input, textarea, select, .jv__close, .jw:not(.gone)')) return;
    // anything carrying data-fruits throws those (mouse or touch): the hero arrows, the "Add more ice" buttons
    // (ice cubes), and the whole open juice page (its own fruit)
    const el = e.target.closest('[data-fruits]');
    if (el) return fruitBurst(e.clientX, e.clientY, el.dataset.fruits.split(',').map(s => s.trim()).filter(Boolean));
    // elsewhere on the home screen only: a mixed handful, mouse only — on phones a touch also starts a scroll
    if (e.pointerType !== 'mouse' || !e.target.closest('#home')) return;
    fruitBurst(e.clientX, e.clientY, MIXED.slice().sort(() => Math.random() - 0.5));   // a different mix each click
  };
  // keyboard: Enter / Space on a product bursts from its centre
  const onKey = e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest && e.target.closest('[data-fruits]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    fruitBurst(r.left + r.width / 2, r.top + r.height / 2, el.dataset.fruits.split(','));
  };
  document.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('keydown', onKey);
  return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
}
