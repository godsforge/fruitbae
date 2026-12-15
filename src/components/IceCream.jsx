/* ICE CREAM — scoop studio.
   Scroll: the ice cream photo flies in LEFT → RIGHT (spinning upright) and lands on the stage.
   Click: a flavour opens its detail view. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ICE, ORDER_PROPS } from '../data/content.js';
import { EL, reduceMotion, replayClass } from '../lib/util.js';
import { edgeOf } from '../lib/dividers.js';
import { gsap, rise, useMotion } from '../lib/motion.js';
import { StarFruitClose } from './Icons.jsx';
import FruitBackdrop from './FruitBackdrop.jsx';
import { leaveModal, pushModal, useModalBack } from '../lib/history.js';
import { startScroll, stopScroll } from '../lib/scroll.js';

// what pops out when a flavour is tapped: the scoop itself plus its fruit
const ICE_FRUIT = { 'ic-strawberry': 'strawberry,strawberries', 'ic-bubblegum': 'cherry', 'ic-mocha': 'ic-chocchip', 'ic-chocchip': 'cherry', 'ic-chocolate': 'strawberry,cherries', 'ic-sundae': 'cherry,cherries' };
const iceFruit = s => s.img + ',' + (ICE_FRUIT[s.img] || 'cherry');

export default function IceCream() {
  const [cur, setCur] = useState(0);
  const [out, setOut] = useState(-1);          // the scoop that is leaving
  const [on, setOn] = useState(-1);            // the scoop that has landed
  const [detail, setDetail] = useState(false);
  const sec = useRef(null), info = useRef(null), timer = useRef(0), first = useRef(true);
  const stage = useRef(null), photos = useRef(null);

  const show = i => setCur(c => { if (i !== c) setOut(c); return i; });

  useEffect(() => {
    const raf = requestAnimationFrame(() => setOn(cur));
    const t = setTimeout(() => setOut(-1), 700);
    if (!first.current) replayClass(info.current, 'swap');
    first.current = false;
    timer.current = 0;
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [cur]);

  // auto-rotate flavours only while the section is on screen (and no detail view is open)
  const paused = useRef(false);
  paused.current = detail;
  useEffect(() => {
    if (reduceMotion) return;
    let visible = false, raf = 0, last = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .3 });
    io.observe(sec.current);
    const loop = t => {
      const dt = t - last; last = t;
      if (visible && !document.hidden && !paused.current) { timer.current += dt; if (timer.current > 4200) { timer.current = 0; setCur(c => { setOut(c); return (c + 1) % ICE.length; }); } }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  useMotion(sec, root => {
    // fly-in: the real ice cream photo sweeps LEFT → RIGHT onto the stage, spinning down to stand upright
    gsap.fromTo(photos.current, { x: () => -(stage.current.getBoundingClientRect().right + 60), y: 0, rotate: -28 },
      { x: 0, rotate: 0, ease: 'none', keyframes: { y: [0, -26, 0] },
        scrollTrigger: { trigger: stage.current, start: 'top bottom', end: 'center 58%', scrub: .8, invalidateOnRefresh: true } });
    // copy: eyebrow slides in, headline rises, then the flavour card and buttons
    rise(root.querySelectorAll('.ice__copy > .eyebrow, .ice__copy > .h2'), root.querySelector('.ice__copy'), { y: 60, stagger: .12 });
    rise(root.querySelectorAll('.ice__info, .ice__actions'), root.querySelector('.ice__copy'), { y: 30, delay: .25, stagger: .12 });
    // flavour picker drops in one by one from the right
    gsap.from(root.querySelectorAll('.ice__pick'), { x: 50, autoAlpha: 0, duration: .7, stagger: .07, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: root.querySelector('.ice__picker'), start: 'top 85%', toggleActions: 'play none none reverse' } });
    // background fruit drifts slower than the page
    gsap.to(root.querySelector('.ice__halo'), { yPercent: -12, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- product detail view ---------- */
  const dlg = useRef(null), dImg = useRef(null), dText = useRef(null);
  const closeDetail = useCallback(() => {
    if (!dlg.current) return;
    const done = () => { setDetail(false); document.documentElement.classList.remove('icd-open'); startScroll(); };
    if (reduceMotion) return done();
    const src = stage.current.querySelector('.ice__scoop.on') || stage.current;
    const a = src.getBoundingClientRect(), b = dImg.current.getBoundingClientRect();
    const tl = gsap.timeline({ onComplete: done });
    tl.to(dText.current.children, { x: 40, autoAlpha: 0, duration: .3, stagger: .03, ease: 'power2.in' })
      .to(dImg.current, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.height / b.height, rotation: 0, duration: .6, ease: 'power3.inOut' }, '<.1')
      .to(dlg.current, { autoAlpha: 0, duration: .35 }, '-=.25');
  }, []);
  useModalBack('ice', detail, closeDetail);

  function openDetail() {
    setDetail(true);
    pushModal('ice');
    document.documentElement.classList.add('icd-open');
    stopScroll();
  }
  // shared-element open: the stage scoop travels into the detail view
  useEffect(() => {
    if (!detail) return;
    const src = stage.current.querySelector('.ice__scoop.on') || stage.current;
    const a = src.getBoundingClientRect(), b = dImg.current.getBoundingClientRect();
    if (reduceMotion) return;
    const tl = gsap.timeline();
    tl.fromTo(dlg.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: .35, ease: 'none' })
      .fromTo(dImg.current, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.height / b.height },
        { x: 0, y: 0, scale: 1, rotation: -4, duration: .8, ease: 'power3.inOut' }, 0)
      .from(dText.current.children, { x: 50, autoAlpha: 0, duration: .6, stagger: .07 }, .35);
    return () => tl.kill();
  }, [detail]);
  // next / previous flavour inside the detail view: slide across
  function step(d) {
    if (reduceMotion) return show((cur + d + ICE.length) % ICE.length);
    gsap.timeline()
      .to([dImg.current, ...dText.current.children], { x: -60 * d, autoAlpha: 0, duration: .28, stagger: .02, ease: 'power2.in',
        onComplete: () => show((cur + d + ICE.length) % ICE.length) })
      .fromTo([dImg.current, ...dText.current.children], { x: 60 * d, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .5, stagger: .03, ease: 'power3.out', delay: .05 });
  }
  useEffect(() => {
    if (!detail) return;
    const onKey = e => { if (e.key === 'Escape') leaveModal('ice', closeDetail); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const f = ICE[cur], edge = edgeOf('icecream');
  return (
    <section className={'ice' + edge.cls} id="icecream" ref={sec} aria-label="Ice cream flavours" style={{ ...edge.style, '--ic1': f.c1, '--ic2': f.c2 }}>
      <svg className="ice__melt" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path className="ice__melt-fill" d="M0 0 H1440 V26 C1400 26 1392 70 1376 70 C1360 70 1360 30 1320 30 C1270 30 1268 104 1240 104 C1212 104 1214 34 1160 32 C1100 30 1090 58 1060 58 C1030 58 1036 26 980 26 C930 26 926 88 900 88 C874 88 878 30 820 30 C760 30 752 118 722 118 C692 118 694 34 640 32 C590 30 580 64 552 64 C524 64 530 28 470 28 C420 28 414 96 388 96 C362 96 366 32 310 30 C260 28 252 60 226 60 C200 60 204 26 150 26 C104 26 100 80 74 80 C48 80 50 26 0 26 Z" />
        <g className="ice__drips"><ellipse cx="722" cy="118" rx="9" ry="11" /><ellipse cx="1240" cy="104" rx="8" ry="10" /><ellipse cx="388" cy="96" rx="8" ry="10" /><ellipse cx="900" cy="88" rx="7" ry="9" /></g>
      </svg>
      <img className="ice__float f2" src={EL('strawberry')} alt="" data-speed="-0.14" loading="lazy" />
      <img className="ice__float f3" src={EL('kiwi')} alt="" data-speed="0.3" loading="lazy" />

      <div className="wrap ice__wrap">
        <div className="ice__copy">
          <p className="eyebrow">The scoop studio</p>
          <h2 className="h2">Cold, creamy &amp; <em>melting for you.</em></h2>
          <div className="ice__info" ref={info} aria-live="polite">
            <h3>{f.name}</h3>
            <p>{f.desc}</p>
            <ul className="ice__tags">{f.tags.map(t => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="ice__actions">
            <a className="btn btn--brand" {...ORDER_PROPS}>Order a scoop</a>
            <button className="btn btn--ghost" type="button" data-fruits={iceFruit(f)} onClick={openDetail} aria-haspopup="dialog">See it up close</button>
          </div>
        </div>

        <div className="ice__stage" ref={stage}>
          <span className="ice__halo" aria-hidden="true" />
          <div className="ice__scoops" ref={photos}>
            {ICE.map((s, i) => (
              <img key={s.img} className={'ice__scoop' + (i === cur && on === cur ? ' on' : '') + (i === out ? ' out' : '')} src={EL(s.img)} alt={s.name + ' ice cream'} loading="lazy" />
            ))}
          </div>
          <button className="ice__open" type="button" data-fruits={iceFruit(f)} onClick={openDetail} aria-label={`See ${f.name} up close`} />
          <span className="ice__plate" aria-hidden="true" />
          <svg className="ice__puddle" viewBox="0 0 300 60" aria-hidden="true"><path d="M20 30 C20 10 80 8 150 10 C220 8 282 12 280 30 C282 48 240 46 220 52 C200 58 190 44 160 50 C130 56 120 46 90 52 C60 58 20 50 20 30 Z" /></svg>
        </div>

        <div className="ice__picker" role="tablist" aria-label="Choose a flavour">
          {ICE.map((s, i) => (
            <button key={s.img} className="ice__pick" type="button" data-fruits={iceFruit(s)} role="tab" aria-label={s.name} aria-selected={i === cur} onClick={() => { show(i); timer.current = 0; }}>
              <img src={EL(s.img)} alt="" loading="lazy" /><span>{s.name}</span>
            </button>
          ))}
        </div>
      </div>

      {detail && createPortal(
        <div className="icd" ref={dlg} role="dialog" aria-modal="true" aria-label={f.name} style={{ '--ic1': f.c1, '--ic2': f.c2 }}>
          <FruitBackdrop fruits={iceFruit(f).split(',')} id={f.img} />
          <div className="icd__visual">
            <span className="icd__halo" aria-hidden="true" />
            <img className="icd__img" ref={dImg} src={EL(f.img)} alt={f.name + ' ice cream'} />
          </div>
          <div className="icd__text" ref={dText}>
            <p className="eyebrow">Scoop {String(cur + 1).padStart(2, '0')} / {String(ICE.length).padStart(2, '0')}</p>
            <h2 className="icd__name">{f.name}</h2>
            <p className="icd__desc">{f.desc}</p>
            <ul className="ice__tags">{f.tags.map(t => <li key={t}>{t}</li>)}</ul>
            <div className="icd__actions">
              <a className="btn btn--brand" {...ORDER_PROPS}>Order this scoop</a>
              <div className="icd__nav">
                <button className="ctrl__btn" type="button" aria-label="Previous flavour" onClick={() => step(-1)}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
                <button className="ctrl__btn" type="button" aria-label="Next flavour" onClick={() => step(1)}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
              </div>
            </div>
          </div>
          <button className="jv__close" type="button" aria-label="Close" onClick={() => leaveModal('ice', closeDetail)} autoFocus><StarFruitClose /></button>
        </div>, document.body
      )}
    </section>
  );
}
