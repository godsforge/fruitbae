/* Juice & fruit section dividers — every one different.
   The section above is cut to the edge shape (CSS mask from --edge) and laps over the next one,
   so colours always match; the <Divider> on top adds real fruit, drips, bubbles and spray. */
import { DIVIDER_AFTER } from '../data/content.js';
import { EL, seeded } from './util.js';

const W = 1440, H = 130;
const rnd = seeded(7);
const f1 = v => v.toFixed(1);
const gauss = (x, c, s) => Math.exp(-((x - c) ** 2) / (2 * s * s));

// smooth edge y = f(x): the edge segment from the right side back to the left
const curve = (f, n = 90) => { let s = ''; for (let i = n; i >= 0; i--) { const x = W * i / n; s += ` L${f1(x)} ${f1(f(x))}`; } return { seg: s, yR: f(W), f }; };
// juice drips hanging from a level line
const drips = (b, list) => {
  let s = '';
  [...list].sort((a, c) => c[0] - a[0]).forEach(([x, w, len]) => {
    s += ` L${f1(x + w)} ${b} C${f1(x + w * .55)} ${b + 2} ${f1(x + w * .5)} ${f1(b + len * .45)} ${f1(x + w * .62)} ${f1(b + len * .72)}`;
    s += ` C${f1(x + w * .8)} ${f1(b + len * 1.02)} ${f1(x - w * .8)} ${f1(b + len * 1.02)} ${f1(x - w * .62)} ${f1(b + len * .72)}`;
    s += ` C${f1(x - w * .5)} ${f1(b + len * .45)} ${f1(x - w * .55)} ${b + 2} ${f1(x - w)} ${b}`;
  });
  return { seg: s + ` L0 ${b}`, yR: b, f: () => b };
};

const SHAPES = {
  float: () => curve(x => 58 + 16 * Math.sin(x / W * Math.PI * 3) + 7 * Math.sin(x / W * Math.PI * 8.4 + 1)),          // juice surface
  drip: () => drips(30, [[90, 22, 58], [250, 30, 86], [420, 16, 40], [585, 26, 70], [760, 34, 92], [930, 18, 48], [1100, 28, 80], [1260, 20, 56], [1390, 24, 66]]),
  splash: () => curve(x => 104 - 22 * gauss(x, 720, 260) - [[720, 70], [650, 54], [790, 58], [585, 40], [858, 42], [520, 24], [925, 26]].reduce((a, [c, hgt]) => a + hgt * gauss(x, c, 13), 0), 240),
  melt: () => {                                                                                                    // melting ice cream lobes
    const b = 26; let s = '', x = W;
    while (x > 0) { const w = 110 + rnd() * 150, x0 = Math.max(0, x - w), dep = 30 + rnd() * 62; s += ` L${f1(x)} ${b} C${f1(x - w * .08)} ${f1(b + dep)} ${f1(x0 + w * .08)} ${f1(b + dep)} ${f1(x0)} ${b}`; x = x0; }
    return { seg: s, yR: b, f: () => b + 30 };
  },
  fizz: () => {                                                                                                    // edge made of bubbles
    const b = 46; let s = '', x = W;
    while (x > 0) { const r = 26 + rnd() * 40, x0 = Math.max(0, x - r * 2); s += ` L${f1(x)} ${b} A${f1((x - x0) / 2)} ${f1(r * .9)} 0 0 1 ${f1(x0)} ${b}`; x = x0; }
    return { seg: s, yR: b, f: () => b };
  },
  pour: () => curve(x => 112 - 78 * Math.pow(x / W, 1.35) + 11 * Math.sin(x / W * Math.PI * 5)),                      // wave from the right
  drip2: () => drips(24, [[60, 14, 70], [170, 18, 98], [330, 12, 54], [470, 20, 104], [640, 14, 66], [800, 22, 100], [960, 12, 50], [1110, 18, 92], [1270, 14, 72], [1400, 16, 86]])
};

// real-fruit decorations per divider: [image, x (0-1), size scale, spin]
const FRUIT = {
  float: [['orange-slice', .14, 1, -18], ['strawberry', .33, .8, 12], ['mint', .5, .75, 0], ['lime', .69, .9, 20], ['cherry', .87, .7, -8]],
  splash: [['strawberry', .5, .85, 0]],
  melt: [['cherry', .5, .9, -6]],
  fizz: [['lime-2', .2, .8, 0], ['mint', .8, .7, 0]],
  pour: [['watermelon', .26, 1.1, -12], ['kiwi', .55, .85, 10], ['orange-slice', .8, .9, 0]]
};
const DROP = { drip: '#ee3f7d', drip2: '#ee4d78' };
const TIPS = { drip: [30, [[90, 58], [250, 86], [585, 70], [760, 92], [1100, 80], [1390, 66]]], drip2: [24, [[170, 98], [470, 104], [800, 100], [1110, 92], [1400, 86]]] };

const at = (x, y) => ({ left: (x * 100).toFixed(2) + '%', top: `calc(var(--sdh) * ${(y / H).toFixed(3)})` });

function build(kind) {
  const e = SHAPES[kind]();
  const fill = `M0 0 H${W} V${f1(e.yR)}${e.seg} Z`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path d='${fill}'/></svg>`;
  const items = [];
  (FRUIT[kind] || []).forEach(([n, x, s, r], i) => items.push({ t: 'fruit', src: EL(n), style: { ...at(x, e.f(x * W)), '--fs': s, '--fr': r + 'deg', '--fd': (-i * .7).toFixed(1) + 's' } }));
  if (DROP[kind]) {                                      // drops fall from the drip tips
    const [base, tips] = TIPS[kind];
    tips.forEach(([x, len], i) => items.push({ t: 'drop', style: { ...at(x / W, base + len), '--dc': DROP[kind], '--dd': (i * .55 + rnd() * .6).toFixed(2) + 's' } }));
  }
  if (kind === 'splash') for (let i = 0; i < 12; i++) {  // spray flying off the crown
    const a = -Math.PI / 2 + (rnd() - .5) * 2.2;
    items.push({ t: 'spray', style: { ...at(.5 + (rnd() - .5) * .14, 40), '--sx': f1(Math.cos(a) * (40 + rnd() * 90)) + 'px', '--sy': f1(Math.sin(a) * (50 + rnd() * 70)) + 'px', '--dd': f1(rnd() * 2) + 's', '--ss': f1(5 + rnd() * 8) + 'px' } });
  }
  if (kind === 'pour') for (let i = 0; i < 10; i++) {
    const x = .4 + rnd() * .55;
    items.push({ t: 'spray pour', style: { ...at(x, e.f(x * W)), '--sx': f1(-20 - rnd() * 60) + 'px', '--sy': f1(-30 - rnd() * 60) + 'px', '--dd': f1(rnd() * 2.4) + 's', '--ss': f1(5 + rnd() * 7) + 'px' } });
  }
  if (kind === 'fizz') for (let i = 0; i < 16; i++) {   // soda bubbles rising out of the fizz
    items.push({ t: 'bub', style: { ...at(rnd(), 70 + rnd() * 50), '--ss': f1(6 + rnd() * 14) + 'px', '--dd': f1(rnd() * 3) + 's', '--dt': f1(2.2 + rnd() * 1.6) + 's' } });
  }
  return { kind, edge: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, line: `M${W} ${f1(e.yR)}${e.seg}`, items, W, H };
}

// built once, in page order, so the seeded shapes never change between renders
export const DIVIDERS = Object.fromEntries(Object.entries(DIVIDER_AFTER).map(([up, kind]) => [up, build(kind)]));

// props for a section that sits above a divider: class "waved" + its --edge mask
export const edgeOf = id => (DIVIDERS[id] ? { cls: ' waved', style: { '--edge': DIVIDERS[id].edge } } : { cls: '', style: {} });
