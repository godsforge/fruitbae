/* HERO — flavour slider: giant words, floating real fruit, and a live 3D juice glass */
import { useCallback, useEffect, useRef, useState } from 'react';
import { SLIDES, SLOTS, juiceBurst } from '../data/content.js';
import { EL, clamp, pad2 } from '../lib/util.js';
import { load3D } from '../lib/three.js';
import { ICE } from '../lib/burst.js';
import { gsap, useMotion } from '../lib/motion.js';

const DURATION = 6000;
const len = SLIDES.length;

export default function Hero({ started }) {
  const [{ idx, prev }, setSlide] = useState({ idx: -1, prev: -1 });
  const [has3d, setHas3d] = useState(false);
  const [no3d, setNo3d] = useState(false);
  const [iceLeft, setIceLeft] = useState(12);       // extra ice cubes the glass can still take
  const hero = useRef(null), stage = useRef(null), bar = useRef(null), canvas = useRef(null), viewer = useRef(null);
  const live = useRef({ idx: -1, timer: 0, paused: false, tmx: 0, tmy: 0 });

  const go = useCallback(n => setSlide(s => {
    n = (n + len) % len;
    return n === s.idx ? s : { idx: n, prev: s.idx };
  }), []);

  // a new flavour: recolour the page, refill the 3D glass, restart the timer
  useEffect(() => {
    live.current.idx = idx; live.current.timer = 0;
    if (idx < 0) return;
    const s = SLIDES[idx];
    Object.entries(s.c).forEach(([k, v]) => document.body.style.setProperty('--' + k, v));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', s.c.bg2);
    viewer.current?.open({ c1: s.c.juice, c2: s.c.juice2, juice: s.key });
    setIceLeft(12);
  }, [idx]);

  // start once the loader has revealed the page
  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => go(0), 200);
    let raf = 0, last = performance.now(), mx = 0, my = 0, lastMx = '', lastMy = '', lastBar = '';
    const L = live.current;
    const tick = now => {
      const dt = now - last; last = now;
      if (L.idx >= 0 && !L.paused && !document.hidden && scrollY < innerHeight * .8) {
        L.timer += dt;
        if (L.timer >= DURATION) { L.timer = 0; go(L.idx + 1); }
      }
      raf = requestAnimationFrame(tick);
      if (scrollY > innerHeight * 1.2) return;                       // hero off screen: nothing to draw
      const bx = clamp(L.timer / DURATION, 0, 1).toFixed(4);
      if (bar.current && bx !== lastBar) { lastBar = bx; bar.current.style.transform = `scaleX(${bx})`; }
      mx += (L.tmx - mx) * .06; my += (L.tmy - my) * .06;          // lerped mouse parallax
      // writing these restyles the whole hero, so only when the eased value has really moved
      const sx = mx.toFixed(3), sy = my.toFixed(3);
      if (sx !== lastMx) { lastMx = sx; stage.current.style.setProperty('--mx', sx); }
      if (sy !== lastMy) { lastMy = sy; stage.current.style.setProperty('--my', sy); }
    };
    raf = requestAnimationFrame(tick);
    const onVis = () => { last = performance.now(); };
    const onKey = e => {
      if (scrollY > innerHeight * .6) return;
      if (e.key === 'ArrowRight') go(L.idx + 1);
      if (e.key === 'ArrowLeft') go(L.idx - 1);
    };
    document.addEventListener('visibilitychange', onVis);
    addEventListener('keydown', onKey);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); removeEventListener('keydown', onKey); };
  }, [started, go]);

  // scroll offset for the hero's own parallax
  useEffect(() => {
    let queued = 0, lastSy = '';
    const update = () => {
      queued = 0;
      const v = Math.min(scrollY, innerHeight * 1.2).toFixed(1);   // stops at the same point it always reached
      if (v !== lastSy) { lastSy = v; stage.current.style.setProperty('--sy', v); }
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(queued); removeEventListener('scroll', onScroll); };
  }, []);

  // phones/tablets: the 3D canvas reaches above the screen so the pour falls from the top edge — but only just
  // past it (60px), since every pixel above the stage is drawn and then clipped away
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const fit = () => {
      c.style.removeProperty('--ext');
      if (innerWidth > 900) return;                                   // desktop: no extension needed
      const g = c.parentElement, base = g.offsetHeight * 1.65;         // .hero3d is 165% of the glasses box
      const bottomInStage = g.offsetTop + g.offsetHeight * 0.98;        // canvas sits 2% above the box bottom
      if (base > 0) c.style.setProperty('--ext', Math.max(0, (bottomInStage + 60) / base - 1).toFixed(3));
    };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [no3d]);

  // live 3D glass — loaded after the page has settled; if WebGL is missing the photo glasses stay
  useEffect(() => {
    let io, cancelled = false, t;
    const start = () => load3D()
      .then(m => m.createViewer(canvas.current, { showcase: true }))
      .then(v => {
        if (cancelled) return;
        viewer.current = v;
        if (import.meta.env.DEV) window.__heroViewer = v;          // dev-only handle for performance checks
        const i = Math.max(0, live.current.idx), s = SLIDES[i];
        v.open({ c1: s.c.juice, c2: s.c.juice2, juice: s.key });
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.resume() : v.pause()));   // no drawing off screen
        io.observe(stage.current);
        setHas3d(true);
      })
      .catch(() => setNo3d(true));
    const later = () => { t = setTimeout(start, 400); };
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
    return () => { cancelled = true; clearTimeout(t); io?.disconnect(); removeEventListener('load', later); };
  }, []);

  // scroll: the glass travels RIGHT → LEFT as the hero scrolls away, leaning into the move.
  // Only its position and lean change — never its size, never the camera.
  useMotion(hero, () => {
    const st = stage.current, m = { p: 0 };
    const apply = () => {
      const p = m.p, wide = innerWidth > 760;
      st.style.setProperty('--gx', (-(wide ? 34 : 20) * p).toFixed(2) + 'vw');
      st.style.setProperty('--gy', (6 * p).toFixed(2) + 'vh');
      st.style.setProperty('--gr', (-9 * p).toFixed(2) + 'deg');                 // photo-glass fallback lean
      viewer.current?.setTilt(0.16 * Math.sin(p * Math.PI * .9), 0.05 * p);       // live 3D glass lean
    };
    gsap.to(m, { p: 1, ease: 'none', onUpdate: apply,
      scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: .9, invalidateOnRefresh: true } });
    // small UI steps aside as the glass leaves
    const out = { ease: 'none', scrollTrigger: { trigger: hero.current, start: '15% top', end: '55% top', scrub: true } };
    gsap.to(st.querySelectorAll('.ctrl, .icebtn'), { autoAlpha: 0, y: -24, ...out });
    gsap.to(st.querySelector('.badge'), { autoAlpha: 0, ...out });
  });

  // swipe
  const touch = useRef(null);
  const onTouchStart = e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; };
  const onTouchEnd = e => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1];
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(live.current.idx + (dx < 0 ? 1 : -1));
    touch.current = null;
  };
  const onPointerMove = e => {
    if (e.pointerType !== 'mouse') return;
    const r = stage.current.getBoundingClientRect();
    live.current.tmx = ((e.clientX - r.left) / r.width - .5) * 2;
    live.current.tmy = ((e.clientY - r.top) / r.height - .5) * 2;
  };

  const slots = layer => SLOTS.map((sl, si) => ({ sl, si })).filter(({ sl }) => sl.layer === layer).map(({ sl, si }) => {
    const dx = sl.x - 50, dy = sl.y - 50, d = Math.hypot(dx, dy) || 1;    // fly-out vector: away from the centre
    return (
      <div key={si} className={'slot' + (sl.m ? ' m-hide' : '')} style={{ '--x': sl.x + '%', '--y': sl.y + '%', '--s': sl.s, '--dp': sl.dp }}>
        {SLIDES.map((s, i) => {
          const [name, rot] = s.fruits[si];
          return (
            <div key={i} className={'fly' + (i === idx ? ' is-active' : '')} style={{
              '--ox': (dx / d) * 60 + 'vw', '--oy': (dy / d) * 50 - 20 + 'vh', '--orot': (si % 2 ? 1 : -1) * 160 + 'deg', '--k': si, '--r': rot + 'deg',
              '--dur': 5 + (si % 4) + 's', '--del': -si * .7 + 's', ...(sl.blur ? { '--blur': sl.blur + 'px' } : {})
            }}>
              <img src={EL(name)} alt="" draggable="false" />
            </div>
          );
        })}
      </div>
    );
  });

  const s = SLIDES[Math.max(0, idx)];
  const slideFruit = juiceBurst(s.name).join(',');   // a click anywhere on the home screen throws the fruit in this juice's name
  return (
    <section ref={hero} className="hero" id="home" data-fruits={slideFruit} aria-roledescription="carousel" aria-label="Featured juices">
      <div className={'stage' + (has3d ? ' has-3d' : '')} ref={stage} onMouseEnter={() => { live.current.paused = true; }} onMouseLeave={() => { live.current.paused = false; }}
        onPointerMove={onPointerMove} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="stage__bg" />
        <div className="stage__grain" />

        <div className="words" aria-hidden="true">
          <div className="words__track" style={idx >= 0 ? { transform: `translateX(${-idx * 100}%)` } : undefined}>
            {SLIDES.map((sl, i) => (
              <div key={i} className={'word' + (i === idx ? ' is-active' : '')}>
                {[...sl.word].map((ch, k) => <span key={k} style={{ '--i': k }}>{ch}</span>)}
              </div>
            ))}
          </div>
        </div>

        <div className="fruits fruits--back">{slots('back')}</div>

        <div className="glasses">
          {SLIDES.map((sl, i) => (
            <div key={i} className={'glass' + (i === idx ? ' is-active' : i === prev ? ' is-leaving' : '')}>
              <img className={'glass__img' + (sl.wide ? ' is-wide' : '')} src={sl.glass} alt={`${sl.name} — Fruitbae Karur`} />
              <span className="glass__shine" />
            </div>
          ))}
          {!no3d && <canvas className="hero3d" ref={canvas} aria-hidden="true" />}
        </div>

        <div className="fruits fruits--front">{slots('front')}</div>

        <div className="pool" aria-hidden="true">
          <svg className="pool__w pool__w1" viewBox="0 0 2880 220" preserveAspectRatio="none"><path d="M0 90 C240 40 480 140 720 90 S1200 40 1440 90 S1920 140 2160 90 S2640 40 2880 90 V220 H0Z" /></svg>
          <svg className="pool__w pool__w2" viewBox="0 0 2880 220" preserveAspectRatio="none"><path d="M0 120 C200 80 520 170 720 120 S1240 80 1440 120 S1960 170 2160 120 S2680 80 2880 120 V220 H0Z" /></svg>
          <div className="pool__drops"><i /><i /><i /><i /><i /><i /></div>
        </div>

        <div className="badge" aria-hidden="true">
          <svg viewBox="0 0 200 200" className="badge__ring">
            <defs><path id="circ" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" /></defs>
            <text><textPath href="#circ" textLength="462" lengthAdjust="spacing">REAL FRUIT • CRUSH TO DRINK • FRUITBAE KARUR •</textPath></text>
          </svg>
          <span className="badge__num">100%</span>
        </div>

        {has3d && (
          <button className="icebtn" type="button" disabled={!iceLeft} data-fruits={iceLeft ? ICE : undefined} onClick={() => { live.current.timer = 0; setIceLeft(viewer.current?.addIce(2) ?? 0); }}
            aria-label={iceLeft ? 'Add more ice to the glass' : 'The glass is full of ice'}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8 9l3-2M9 14l5-4" /></svg>
            {iceLeft ? 'Add more ice' : 'Full of ice!'}
          </button>
        )}

        <div className="ctrl">
          <span className="ctrl__count"><b>{pad2(Math.max(0, idx) + 1)}</b> / <span>{pad2(len)}</span></span>
          <div className="ctrl__bar"><span ref={bar} /></div>
          <button className="ctrl__btn" data-fruits={slideFruit} aria-label="Previous flavour" onClick={() => go(live.current.idx - 1)}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button className="ctrl__btn" data-fruits={slideFruit} aria-label="Next flavour" onClick={() => go(live.current.idx + 1)}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>

        <div className="scroll-hint" aria-hidden="true"><span />Scroll</div>
      </div>
    </section>
  );
}
