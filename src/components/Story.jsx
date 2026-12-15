/* OUR CRUSH — the real glass fills with juice as you scroll, fruit drops in */
import { useEffect, useRef, useState } from 'react';
import { STEPS } from '../data/content.js';
import { EL, clamp, reduceMotion } from '../lib/util.js';
import { edgeOf } from '../lib/dividers.js';
import FruitRain from './FruitRain.jsx';
import { gsap, useMotion } from '../lib/motion.js';

const CLIP = 'M72 40 L72 94 L86.6 680.5 A173.4 69.5 0 0 0 433.4 680.5 L448 94 L448 40 Z';

export default function Story() {
  const [step, setStep] = useState(0);
  const sec = useRef(null), liquid = useRef(null), pct = useRef(null), zone = useRef(null);
  const live = useRef({ step: 0, visible: false });

  // scroll → fill level, % full and the active step
  useEffect(() => {
    let queued = 0, lastFill = -1, lastStep = -1;
    const update = () => {
      queued = 0;
      const r = sec.current.getBoundingClientRect(), vh = innerHeight;
      live.current.visible = r.top < vh && r.bottom > 0;
      const sp = clamp(-r.top / (r.height - vh), 0, 1), fill = clamp(sp * 1.12, 0, 1);
      const si = Math.min(2, Math.floor(sp * 3));
      live.current.step = si;
      if (!live.current.visible && fill === lastFill && si === lastStep) return;   // off screen and settled: nothing to redraw
      if (fill !== lastFill) {
        lastFill = fill;
        liquid.current.style.setProperty('--fill', fill.toFixed(3));
        pct.current.textContent = Math.round(fill * 100);
      }
      if (si !== lastStep) { lastStep = si; setStep(si); liquid.current.style.setProperty('--lq', STEPS[si].color); }
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(queued); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, []);

  // a fruit drops into the glass every ~0.65 s while the section is on screen
  useEffect(() => {
    if (reduceMotion) return;
    let raf = 0, lastDrop = 0;
    const tick = t => {
      if (live.current.visible && t - lastDrop > 650) {
        lastDrop = t;
        const set = STEPS[live.current.step].fruits, z = zone.current;
        const img = document.createElement('img');
        img.src = EL(set[Math.floor(Math.random() * set.length)]); img.alt = '';
        img.style.left = (40 + Math.random() * 16) + '%';
        img.style.setProperty('--fy', (z.getBoundingClientRect().height * (.5 + Math.random() * .12)) + 'px');
        img.style.setProperty('--fr', (Math.random() > .5 ? 1 : -1) * (120 + Math.random() * 240) + 'deg');
        img.style.setProperty('--t', (1.8 + Math.random() * .8) + 's');
        img.addEventListener('animationend', () => img.remove());
        z.appendChild(img);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // scroll in: the glass rises up from below as the juice wall passes, the copy slides in from the right
  useMotion(sec, root => {
    const st = { trigger: root, start: 'top 75%', end: 'top top', scrub: .8 };
    gsap.fromTo(root.querySelector('.story__visual'), { y: 140, autoAlpha: .2 }, { y: 0, autoAlpha: 1, ease: 'none', scrollTrigger: st });
    gsap.from(root.querySelectorAll('.story__steps > .eyebrow, .story__steps > .h2, .steps'), { x: 80, autoAlpha: 0, stagger: .12, ease: 'none', scrollTrigger: { ...st, start: 'top 65%' } });
    // and out: the glass sinks a little as the next section takes over
    gsap.to(root.querySelector('.story__sticky'), { y: -60, autoAlpha: .4, ease: 'none', scrollTrigger: { trigger: root, start: 'bottom 75%', end: 'bottom 15%', scrub: .8 } });
  });

  const edge = edgeOf('story');
  return (
    <section className={'story' + edge.cls} id="story" ref={sec} style={edge.style}>
      <FruitRain className="story__rain" lazy />
      <div className="story__sticky">
        <div className="story__visual">
          <div className="story__word" data-speed="-0.25" aria-hidden="true">CRUSH</div>
          <div className="drop-zone" ref={zone} aria-hidden="true" />
          {/* real 3D-rendered glass (same render as the loader); juice rises behind it */}
          <svg className="sglass" viewBox="0 0 520 860" aria-hidden="true">
            <defs>
              <clipPath id="gclip"><path d={CLIP} /></clipPath>
              <linearGradient id="gshade" x1="0" x2="1" y1="0" y2="0">
                <stop offset=".14" stopColor="#000" stopOpacity=".28" /><stop offset=".38" stopColor="#fff" stopOpacity=".16" />
                <stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset=".86" stopColor="#000" stopOpacity=".28" />
              </linearGradient>
              <linearGradient id="gdepth" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".12" /><stop offset=".7" stopColor="#000" stopOpacity=".18" /></linearGradient>
              <radialGradient id="gtop" cx=".42" cy=".35" r=".7"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".08" /></radialGradient>
            </defs>
            <g clipPath="url(#gclip)">
              <g className="liquid" ref={liquid}>
                <rect className="liquid__body" x="0" y="0" width="520" height="800" />
                <rect x="0" y="0" width="520" height="800" fill="url(#gdepth)" />
                <rect x="0" y="0" width="520" height="800" fill="url(#gshade)" />
                <circle className="bub" cx="200" cy="0" r="8" /><circle className="bub" cx="300" cy="0" r="6" /><circle className="bub" cx="350" cy="0" r="7" /><circle className="bub" cx="160" cy="0" r="5" />
                <g transform="translate(260 0)"><g className="liquid__surf"><ellipse className="liquid__top" rx="1" ry="1" /><ellipse rx="1" ry="1" fill="url(#gtop)" /></g></g>
              </g>
            </g>
            <image href="assets/img/loader-glass.webp" width="520" height="860" />
          </svg>
          <div className="story__pct"><b ref={pct}>0</b>% full</div>
        </div>
        <div className="story__steps">
          <p className="eyebrow">Our crush</p>
          <h2 className="h2">From fruit<br />to <em>glass.</em></h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.n} className={'step' + (i === step ? ' is-on' : '')}>
                <span>{s.n}</span>
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
