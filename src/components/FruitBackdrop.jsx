/* FRUIT BACKDROP — the product's own fruit scattered behind the juice 3D view and the ice cream
   close-up: pops in when the page opens, then floats. Sharp pieces up front, soft blurred ones
   behind for depth; the middle stays clear for the glass and the text. */
import { EL } from '../lib/util.js';

// [left %, top %, size (vmin), tilt deg, blur px, opacity]
const SLOTS = [
  [3, 6, 15, -18, 0, 1], [30, 2, 9, 24, 3, .55], [50, 8, 7, -30, 5, .4], [66, 4, 11, 12, 0, .95], [90, 12, 10, -10, 2, .7],
  [-3, 40, 11, 30, 3, .6], [99, 30, 12, -24, 0, 1],
  [6, 78, 13, 16, 0, .95], [26, 88, 8, -34, 4, .45], [50, 86, 10, 20, 2, .65], [70, 92, 9, -12, 4, .45], [95, 90, 15, 26, 0, 1]
];

export default function FruitBackdrop({ fruits = [], id = '' }) {
  if (!fruits.length) return null;
  return (
    <div className="fbg" aria-hidden="true" key={id}>
      {SLOTS.map(([x, y, s, r, b, o], i) => {
        const f = fruits[i % fruits.length];
        return (
          <span key={i} className="fbg__item" style={{ left: x + '%', top: y + '%', '--s': s + 'vmin', '--r': r + 'deg', '--b': b + 'px', '--o': o,
            '--d': (i * 0.045).toFixed(2) + 's', '--ft': (4 + (i * 7 % 5)) + 's', '--fd': -((i * 13 % 9) / 2) + 's' }}>
            <img src={f.includes('/') ? f : EL(f)} alt="" draggable="false" />
          </span>
        );
      })}
    </div>
  );
}
