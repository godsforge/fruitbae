// A juice / fruit divider sitting on the edge of the section named by `up`
import { DIVIDERS } from '../lib/dividers.js';

const CLS = { fruit: 'sdiv__fruit', drop: 'sdiv__drop', spray: 'sdiv__spray', 'spray pour': 'sdiv__spray sdiv__spray--pour', bub: 'sdiv__bub' };

export default function Divider({ up }) {
  const d = DIVIDERS[up];
  if (!d) return null;
  return (
    <div className={'sdiv sdiv--' + d.kind} aria-hidden="true">
      <svg className="sdiv__shape" viewBox={`0 0 ${d.W} ${d.H}`} preserveAspectRatio="none"><path className="sdiv__edge" d={d.line} /></svg>
      {d.items.map((it, i) => (it.t === 'fruit'
        ? <img key={i} className={CLS.fruit} src={it.src} alt="" loading="lazy" style={it.style} />
        : <i key={i} className={CLS[it.t]} style={it.style} />))}
    </div>
  );
}
