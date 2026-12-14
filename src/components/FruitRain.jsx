// real fruit tumbling down a section (Our Crush and the finale)
import { useMemo } from 'react';
import { RAIN } from '../data/content.js';
import { EL } from '../lib/util.js';

export default function FruitRain({ className, lazy }) {
  const drops = useMemo(() => RAIN.map((n, i) => {
    const size = 34 + Math.random() * 60;
    return {
      n, style: {
        left: (i / RAIN.length) * 100 + Math.random() * 4 + '%', width: size + 'px',
        animationDuration: 7 + Math.random() * 7 + 's', animationDelay: -Math.random() * 12 + 's',
        '--rr': (Math.random() > .5 ? 1 : -1) * (180 + Math.random() * 360) + 'deg', opacity: .55 + size / 200
      }
    };
  }), []);
  return (
    <div className={className} aria-hidden="true">
      {drops.map((d, i) => <img key={i} src={EL(d.n)} alt="" loading={lazy ? 'lazy' : undefined} style={d.style} />)}
    </div>
  );
}
