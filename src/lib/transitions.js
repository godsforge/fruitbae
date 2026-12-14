/* Juice-wave page transitions — one consistent wave for every section.
   A wall of juice washes over the screen in the direction you travel (rising from the bottom
   when going down the page, pouring from the top when going back up), the page jumps to the
   section underneath, then the wave washes on and off the other side.
   Each destination has its own juice colour, fruit and name riding in the wave.
   Used by nav links, Back/Forward and the mouse wheel at the edge of a section.
   The overlay is a short-lived layer drawn straight onto <body>. */
import { EL, reduceMotion } from './util.js';
import { getLenis, jumpTo } from './scroll.js';

export const PAGE_IDS = ['home', 'juices', 'story', 'menu', 'icecream', 'love', 'visit', 'finale'];

// destination → juice colours (surface → depth), fruit riding the wave, label
export const TRANS = {
  home:     { c1: '#ffb15c', c2: '#ec2a8b', fruit: ['orange-slice', 'strawberry', 'mint'],      label: 'Home' },
  juices:   { c1: '#ff6f86', c2: '#d92e4f', fruit: ['watermelon', 'lime-2', 'mint'],            label: 'Juices' },
  story:    { c1: '#ffad3b', c2: '#f2700f', fruit: ['orange-slice', 'orange', 'mint'],          label: 'Our Crush' },
  menu:     { c1: '#ffd25e', c2: '#f29a12', fruit: ['mango', 'pineapple', 'strawberries'],      label: 'Menu' },
  icecream: { c1: '#ffc6d6', c2: '#ef6a92', fruit: ['strawberry', 'cherry', 'cherries'],        label: 'Ice Cream' },
  love:     { c1: '#ff8fa6', c2: '#d8325a', fruit: ['pomegranate', 'cherries', 'strawberry'],   label: 'Loved in Karur' },
  visit:    { c1: '#b8e06a', c2: '#4f9f3a', fruit: ['kiwi', 'lime', 'mint'],                    label: 'Visit us' },
  finale:   { c1: '#f97bb7', c2: '#ec2a8b', fruit: ['grapes', 'cherry', 'orange-slice'],        label: 'Crush to Drink' }
};

let busy = false;
export const isTransitioning = () => busy;

const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);

// one seamless wave period repeated across a 200%-wide strip, so it can slide forever
const wavePath = (amp, period) => {           // period must divide 1440 so the -50% slide loops seamlessly
  let d = 'M0 80';
  for (let x = period / 2; x <= 2880; x += period / 2) {
    const k = (x / (period / 2)) % 2 ? -1 : 1, cx = x - period / 4;
    d += ` Q${cx} ${80 - k * amp * 1.9} ${x} 80`;
  }
  return d + ' V200 H0 Z';
};
const crest = side => `<svg class="jwv__crest jwv__crest--${side}" viewBox="0 0 2880 200" preserveAspectRatio="none">` +
  `<path class="jwv__w1" d="${wavePath(26, 720)}"/><path class="jwv__w2" d="${wavePath(20, 480)}"/><path class="jwv__w3" d="${wavePath(15, 360)}"/></svg>`;

function build(t, dir) {
  const el = document.createElement('div');
  el.className = 'jwv' + (dir < 0 ? ' jwv--up' : '');
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--c1', t.c1); el.style.setProperty('--c2', t.c2);
  const bubbles = Array.from({ length: 22 }, () =>
    `<i style="left:${rnd(2, 98).toFixed(1)}%;--s:${rnd(6, 22).toFixed(0)}px;--t:${rnd(1.1, 2.2).toFixed(2)}s;--d:${rnd(-2, 0).toFixed(2)}s"></i>`).join('');
  const fruit = Array.from({ length: 6 }, (_, i) =>
    `<img src="${EL(t.fruit[i % t.fruit.length])}" alt="" style="left:${(6 + i * 16 + rnd(-4, 4)).toFixed(1)}%;top:${rnd(14, 80).toFixed(0)}%;--w:${rnd(70, 140).toFixed(0)}px;--r:${rnd(-40, 40).toFixed(0)}deg;--sp:${rnd(-160, 160).toFixed(0)}deg;--d:${(i * .05).toFixed(2)}s">`).join('');
  const spray = Array.from({ length: 18 }, () =>
    `<b style="left:${rnd(1, 99).toFixed(1)}%;--s:${rnd(5, 13).toFixed(0)}px;--h:${rnd(30, 110).toFixed(0)}px;--d:${rnd(0, .5).toFixed(2)}s"></b>`).join('');
  el.innerHTML = `<div class="jwv__flood">${crest('top')}<div class="jwv__spray jwv__spray--top">${spray}</div>` +
    `<div class="jwv__body"><span class="jwv__shine"></span><div class="jwv__bubbles">${bubbles}</div><div class="jwv__fruit">${fruit}</div>` +
    `<p class="jwv__label">${t.label}</p></div>${crest('bot')}<div class="jwv__spray jwv__spray--bot">${spray}</div></div>`;
  document.body.appendChild(el);
  return el;
}

// the wave: in (cover) → jump → out (reveal). dir 1 = travelling down the page, -1 = up
async function juiceWave(t, dir, jump) {
  const el = build(t, dir), flood = el.firstChild;
  const vh = innerHeight, C = Math.round(Math.min(170, Math.max(110, vh * .17)));   // crest height
  el.style.setProperty('--crest', C + 'px');
  flood.style.height = vh + 2 * C + 'px';
  // flood = crest + body (one screen) + crest; it travels from one side, covers, and leaves by the other
  const off = vh + 2 * C;
  const start = dir > 0 ? vh : -off, cover = -C, end = dir > 0 ? -off - 40 : vh + 40;
  const tilt = dir * 2.5;                                              // juice sloshes as it moves
  const at = (y, r) => `translateY(${y}px) rotate(${r}deg)`;
  await flood.animate([{ transform: at(start, tilt) }, { transform: at(cover + dir * 8, -tilt * .3) }, { transform: at(cover, 0) }],
    { duration: 950, easing: 'cubic-bezier(.62,0,.3,1)', fill: 'forwards' }).finished;
  el.classList.add('is-cover');
  jump();
  await wait(260);
  el.classList.remove('is-cover');
  await flood.animate([{ transform: at(cover, 0) }, { transform: at(end, -tilt) }],
    { duration: 1000, easing: 'cubic-bezier(.55,0,.3,1)', fill: 'forwards' }).finished;
  el.remove();
}

// go to a section with the juice wave; how = 'top' (land at its start) or 'end' (land at its end)
export async function juiceGo(target, how = 'top') {   // (a 3rd click-origin argument is accepted and ignored)
  if (busy || !target) return;
  const id = target.id, t = TRANS[id] || TRANS.home;
  const lenis = getLenis();
  const dest = () => how === 'end' ? target.getBoundingClientRect().bottom + scrollY - innerHeight
    : id === 'home' ? 0 : target.getBoundingClientRect().top + scrollY - 10;
  const jump = () => jumpTo(dest());
  if (reduceMotion) { jump(); if (lenis) lenis.start(); return; }
  const dir = dest() >= scrollY ? 1 : -1;
  busy = true;
  if (lenis) lenis.stop();
  try { await juiceWave(t, dir, jump); }
  finally { busy = false; if (lenis) lenis.start(); }
}

// mouse wheel: at the end of a section, keep scrolling → wave to the next one (and back up)
export function installWheelTransitions() {
  if (reduceMotion) return () => {};
  const pages = PAGE_IDS.map(id => document.getElementById(id)).filter(Boolean);
  let acc = 0, accDir = 0, lastT = 0;
  const current = () => {
    const mid = innerHeight / 2;
    let best = 0, bestD = Infinity;
    pages.forEach((s, i) => { const r = s.getBoundingClientRect(); const d = r.top <= mid && r.bottom > mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if (d < bestD) { bestD = d; best = i; } });
    return best;
  };
  const onWheel = e => {
    if (busy) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const root = document.documentElement;
    if (e.ctrlKey || root.classList.contains('jv-open') || root.classList.contains('icd-open') || root.classList.contains('is-loading')) return;
    const dir = Math.sign(e.deltaY); if (!dir) return;
    const i = current(), r = pages[i].getBoundingClientRect(), next = pages[i + dir];
    const atEdge = dir > 0 ? r.bottom <= innerHeight + 6 : r.top >= -6;
    if (!next || !atEdge) { acc = 0; return; }
    const now = performance.now();
    if (dir !== accDir || now - lastT > 400) acc = 0;
    accDir = dir; lastT = now; acc += Math.abs(e.deltaY);
    e.preventDefault(); e.stopImmediatePropagation();                 // hold the page at the edge
    if (acc > 90) { acc = 0; juiceGo(next, dir > 0 ? 'top' : 'end'); }
  };
  addEventListener('wheel', onWheel, { passive: false, capture: true });
  return () => removeEventListener('wheel', onWheel, { capture: true });
}
