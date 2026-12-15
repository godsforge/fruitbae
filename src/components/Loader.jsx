/* LOADER — a real 3D-rendered glass fills with real loading progress while a ring of
   HD fruit pops in around it; then juice floods out and drains open onto the homepage. */
import { useEffect, useRef } from 'react';
import { SLIDES } from '../data/content.js';
import { EL, reduceMotion } from '../lib/util.js';

const FLAV = [
  { j1: '#ff5c7a', j2: '#d1123f', msg: 'Picking the ripest watermelon…', fruit: 'watermelon' },
  { j1: '#ffb347', j2: '#ec6a00', msg: 'Ordering an Orange Burst…', fruit: 'orange-slice' },
  { j1: '#ff9a5a', j2: '#e2471e', msg: 'Adding a Papaya Velvet…', fruit: 'papaya' },
  { j1: '#b55cd6', j2: '#5a1a7a', msg: 'One Grape Royale, extra chilled…', fruit: 'grapes' }
];
const FLY = ['strawberry', 'lime', 'cherry', 'kiwi', 'orange', 'pomegranate', 'mint', 'lime-2', 'watermelon', 'cherries', 'mango', 'strawberries'];
// [image, x, y (unit ring coords), width, start rot, end rot, appears-at %, blur]
const RING = [
  ['watermelon', -.78, -.35, 'clamp(110px,13vw,200px)', -40, -12, 4],
  ['orange-slice', .8, -.4, 'clamp(90px,10vw,160px)', 30, 10, 12],
  ['strawberries', -.92, .5, 'clamp(90px,10vw,150px)', -30, 6, 22],
  ['grapes', .9, .48, 'clamp(80px,9vw,140px)', 20, -8, 32],
  ['kiwi', -.42, -.95, 'clamp(60px,6.5vw,100px)', -60, -20, 42],
  ['pineapple', .46, -1, 'clamp(60px,6.5vw,100px)', 40, 14, 52],
  ['cherries', -.5, 1, 'clamp(70px,7vw,110px)', -40, 4, 62],
  ['mango', .52, .98, 'clamp(76px,8vw,120px)', 30, -10, 70],
  ['lime', -1.15, -.02, 'clamp(56px,6vw,92px)', -80, 0, 78],
  ['pomegranate', 1.16, .02, 'clamp(60px,6vw,96px)', 60, 8, 86],
  ['mint', 0, -1.18, 'clamp(40px,4vw,64px)', -30, 0, 93, 1]
];
const WORD = 'FRUITBAE · KARUR · CRUSH TO DRINK · ';
const CLIP = 'M72 40 L72 94 L86.6 680.5 A173.4 69.5 0 0 0 433.4 680.5 L448 94 L448 40 Z';

export default function Loader({ onReveal }) {
  const r = useRef({});
  const ref = k => el => { r.current[k] = el; };
  const orbs = useRef([]);

  useEffect(() => {
    const { jw, pct: pctEl, msg: msgEl, fly: flyEl, drops: dropsEl, pour, glass } = r.current;
    let seen = false;
    try { seen = sessionStorage.getItem('fb-walk') === '1'; } catch (e) { /* private mode */ }
    const HOLD = +(new URLSearchParams(location.search).get('hold') || 0);   // ?hold=1 keeps the loader up (design QA)
    const timers = [];
    let raf = 0, finished = false;

    // real progress: images the first screen needs
    const assets = [...new Set([...SLIDES.map(s => s.glass), ...SLIDES.map(s => s.thumb),
      ...SLIDES.flatMap(s => s.fruits.map(f => EL(f[0]))), ...FLY.map(EL), ...RING.map(f => EL(f[0]))])];
    let loadedN = 0, fontsOk = false;
    assets.forEach(src => { const im = new Image(); im.onload = im.onerror = () => loadedN++; im.src = src; });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fontsOk = true; });

    // small, soft fruit drifting far behind the glass
    let flyI = 0, flyTimer = 0;
    const spawnFly = () => {
      if (reduceMotion) return;
      const img = document.createElement('img');
      img.src = EL(FLY[flyI++ % FLY.length]); img.alt = '';
      const w = (innerWidth < 700 ? .6 : 1) * (40 + Math.random() * 30);
      const y = Math.random() < .5 ? 6 + Math.random() * 12 : 82 + Math.random() * 10;
      img.style.cssText = `--y:${y}%;--w:${w}px;--b:1.5px;--r:${(Math.random() > .5 ? -1 : 1) * (90 + Math.random() * 200)}deg;--t:${7 + Math.random() * 3}s;opacity:.55`;
      img.addEventListener('animationend', e => { if (e.animationName === 'jwFly') img.remove(); });
      flyEl.appendChild(img);
    };
    // a fruit drops into the glass at each flavour change, with a little splash
    const dropFruit = name => {
      if (reduceMotion) return;
      const img = document.createElement('img');
      img.src = EL(name); img.alt = '';
      img.addEventListener('animationend', () => {
        img.remove();
        for (let i = 0; i < 7; i++) {
          const s = document.createElement('i');
          s.className = 'jw__splash';
          const a = (-160 + i * 23) * Math.PI / 180, d = 30 + Math.random() * 26;
          s.style.cssText = `--sx:${Math.cos(a) * d}px;--sy:${Math.sin(a) * d}px`;
          s.addEventListener('animationend', () => s.remove());
          dropsEl.appendChild(s);
        }
      });
      dropsEl.appendChild(img);
    };

    const MIN = reduceMotion ? 700 : (seen && !HOLD ? 2200 : 4200), HARD_STOP = 9500;
    const t0 = performance.now();
    let shown = 0, lastN = -1, phase = -1;
    const setPhase = p => {
      if (p === phase) return;
      phase = p;
      const f = FLAV[p];
      jw.style.setProperty('--j1', f.j1); jw.style.setProperty('--j2', f.j2);
      msgEl.textContent = f.msg;
      msgEl.classList.remove('swap'); void msgEl.offsetWidth; msgEl.classList.add('swap');
      dropFruit(f.fruit);
    };

    const finish = () => {
      finished = true;
      msgEl.textContent = 'Cheers — crush to drink!';
      try { sessionStorage.setItem('fb-walk', '1'); } catch (e) { /* ignore */ }
      jw.classList.add('is-burst');                       // the fruit ring bursts outward…
      const D = reduceMotion ? 0 : 650;
      timers.push(setTimeout(() => {                      // …then juice floods out of the full glass
        const g = glass.getBoundingClientRect();
        pour.style.setProperty('--ox', ((g.left + g.width / 2) / innerWidth * 100) + '%');
        pour.style.setProperty('--oy', ((g.top + g.height / 2) / innerHeight * 100) + '%');
        jw.classList.add('is-flood');
      }, D));
      timers.push(setTimeout(() => { jw.classList.add('is-reveal'); onReveal(); }, reduceMotion ? 60 : D + 1500));
      timers.push(setTimeout(() => { jw.classList.add('gone'); jw.setAttribute('aria-hidden', 'true'); }, reduceMotion ? 400 : D + 2900));
    };

    const tick = t => {
      if (finished) return;
      const el = t - t0;
      const real = (loadedN / assets.length) * (fontsOk ? 1 : .96);
      let target = Math.min(real, el / MIN) * 100;
      if (el > HARD_STOP) target = 100;                   // never trap visitors on a slow network
      shown += (target - shown) * .08;
      if (target >= 100 && shown > 99.5) shown = 100;
      const n = Math.floor(shown);
      if (n !== lastN) { pctEl.textContent = n; lastN = n; jw.style.setProperty('--p', (shown / 100).toFixed(3)); }
      setPhase(Math.min(3, Math.floor(shown / 25)));
      RING.forEach((f, i) => { const o = orbs.current[i], im = o && o.firstChild; if (im && shown >= f[6] && im.complete && im.naturalWidth) o.classList.add('on'); });
      if (t - flyTimer > 1400) { flyTimer = t; spawnFly(); }
      if (n >= 100 && !HOLD) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { finished = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="jw" id="jw" ref={ref('jw')} role="status" aria-label="Loading Fruitbae">
      <div className="jw__sky" aria-hidden="true"><span className="jw__sun" /></div>
      <div className="jw__word" aria-hidden="true"><span>{WORD}</span><span>{WORD}</span></div>
      <div className="jw__fly" ref={ref('fly')} aria-hidden="true" />
      <div className="jw__orbit" aria-hidden="true">
        {RING.map(([n, x, y, w, r0, rot, , b], i) => (
          <div key={i} className="jw__orb" ref={el => { orbs.current[i] = el; }}
            style={{ '--x': x, '--y': y, '--w': w, '--r0': r0 + 'deg', '--r': rot + 'deg', '--b': (b || 0) + 'px', '--ft': (3 + (i * 37 % 20) / 10) + 's', '--fd': -((i * 53 % 30) / 10) + 's' }}>
            <img src={EL(n)} alt="" />
          </div>
        ))}
      </div>

      <div className="jw__brand">
        <img src="assets/img/logo.webp" alt="" width="52" height="52" />
        <div><b>FRUITBAE<sup>®</sup> · Karur</b><span ref={ref('msg')}>Picking the ripest watermelon…</span></div>
      </div>

      <div className="jw__meter" aria-hidden="true">
        <div className="jw__drops" ref={ref('drops')} />
        {/* real 3D-rendered glass (assets/img/loader-glass.webp); the juice fills behind it */}
        <svg className="jw__glass" ref={ref('glass')} viewBox="0 0 520 860">
          <defs>
            <clipPath id="jwClip"><path d={CLIP} /></clipPath>
            <linearGradient id="jwJuice" x1="0" x2="0" y1="0" y2="1"><stop offset="0" className="jwj1" /><stop offset=".7" className="jwj2" /></linearGradient>
            <linearGradient id="jwShade" x1="0" x2="1" y1="0" y2="0">
              <stop offset=".14" stopColor="#000" stopOpacity=".3" /><stop offset=".38" stopColor="#fff" stopOpacity=".16" />
              <stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset=".86" stopColor="#000" stopOpacity=".3" />
            </linearGradient>
            <radialGradient id="jwTop" cx=".42" cy=".35" r=".7"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".08" /></radialGradient>
          </defs>
          <g clipPath="url(#jwClip)">
            <g className="jw__liquid">
              <rect x="0" y="0" width="520" height="800" fill="url(#jwJuice)" />
              <rect x="0" y="0" width="520" height="800" fill="url(#jwShade)" />
              <circle className="jw__bub" cx="200" cy="0" r="7" /><circle className="jw__bub" cx="300" cy="0" r="5" /><circle className="jw__bub" cx="350" cy="0" r="6" /><circle className="jw__bub" cx="160" cy="0" r="4" />
              <g transform="translate(260 0)"><g className="jw__surf"><ellipse rx="1" ry="1" className="jw__surfc" /><ellipse rx="1" ry="1" fill="url(#jwTop)" /></g></g>
            </g>
          </g>
          <image href="assets/img/loader-glass.webp" width="520" height="860" />
        </svg>
        <div className="jw__pct"><span ref={ref('pct')}>0</span><em>%</em></div>
      </div>

      <div className="jw__pour" ref={ref('pour')} aria-hidden="true">
        <img src="assets/img/logo.webp" alt="" width="170" height="170" />
      </div>
    </div>
  );
}
