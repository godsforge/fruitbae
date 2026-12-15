import { cloneElement, useEffect, useRef, useState } from 'react';
import { RIBBON } from './data/content.js';
import { EL, clamp } from './lib/util.js';
import { getLenis, initLenis, scrollToEl } from './lib/scroll.js';
import { TRANS, installWheelTransitions, juiceGo } from './lib/transitions.js';
import { reduceMotion } from './lib/util.js';
import { gsap, linkLenis, refreshMotion, useMotion } from './lib/motion.js';
import { installFruitBurst } from './lib/burst.js';
import { modalOpen, pushSection } from './lib/history.js';
import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Juices from './components/Juices.jsx';
import Story from './components/Story.jsx';
import Menu from './components/Menu.jsx';
import IceCream from './components/IceCream.jsx';
import Love from './components/Love.jsx';
import Visit from './components/Visit.jsx';
import { Finale, Footer } from './components/Finale.jsx';
import Divider from './components/Divider.jsx';

// the brand ribbon slides sideways against the scroll, like a label wrapping a bottle
function Ribbon() {
  const ref = useRef(null);
  useMotion(ref, root => {
    gsap.fromTo(root.querySelector('.ribbon__row'), { xPercent: 4 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  const row = RIBBON.flatMap(([t, f]) => [<span key={t}>{t}</span>, <img key={t + 'i'} src={EL(f)} alt="" />]);
  return (
    <div ref={ref} className="ribbon" aria-hidden="true">
      <div className="ribbon__row"><div className="ribbon__track">{row}{row.map(el => cloneElement(el, { key: el.key + '2' }))}</div></div>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);     // the loader has opened onto the page
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => installFruitBurst(), []);   // fruit pops out of every product tapped (data-fruits)

  // smooth scroll, held still while the loader plays
  useEffect(() => {
    const l = initLenis(); if (l) l.stop();
    linkLenis();                                     // ScrollTrigger follows the smooth scroll
    addEventListener('load', refreshMotion);
    return () => removeEventListener('load', refreshMotion);
  }, []);

  const onReveal = () => {
    document.documentElement.classList.remove('is-loading');
    getLenis()?.start();
    scrollTo(0, 0);
    setStarted(true);
    refreshMotion();
  };

  // in-page links: each section has its own juice transition
  useEffect(() => {
    const onClick = e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href'), target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setMenuOpen(false);
      pushSection(target.id);                           // so Back / Forward return here
      if (TRANS[target.id] && !reduceMotion) juiceGo(target, 'top', [e.clientX, e.clientY]);
      else scrollToEl(target, id === '#home' ? 0 : -10);
    };
    // Back / Forward between sections replays that section's transition
    history.replaceState({ section: location.hash.slice(1) || 'home' }, '');
    const onPop = () => {
      if (modalOpen() || history.state?.modal) return;  // Back just closed a dialog / Forward to a closed one
      const target = document.getElementById(history.state?.section || location.hash.slice(1) || 'home');
      if (!target) return;
      if (TRANS[target.id] && !reduceMotion) juiceGo(target, 'top'); else scrollToEl(target, target.id === 'home' ? 0 : -10);
    };
    document.addEventListener('click', onClick);
    addEventListener('popstate', onPop);
    const offWheel = installWheelTransitions();
    return () => { document.removeEventListener('click', onClick); removeEventListener('popstate', onPop); offWheel(); };
  }, []);

  // reveal-on-scroll, count-up numbers, and data-speed parallax
  useEffect(() => {
    const countUp = el => {
      const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), t0 = performance.now(), d = 1600;
      const step = t => {
        const p = clamp((t - t0) / d, 0, 1);
        el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      en.target.querySelectorAll('.count').forEach(countUp);
      io.unobserve(en.target);
    }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal, .finale').forEach(el => io.observe(el));

    const para = [...document.querySelectorAll('[data-speed]')];
    const speeds = para.map(el => parseFloat(el.dataset.speed));
    let queued = 0;
    const update = () => {
      queued = 0;
      const vh = innerHeight;
      // read every position first, then write — one layout per frame instead of one per element
      const centres = para.map(el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 - vh / 2; });
      para.forEach((el, i) => { el.style.transform = `translate3d(0,${(centres[i] * speeds[i]).toFixed(1)}px,0)`; });
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { io.disconnect(); cancelAnimationFrame(queued); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, []);

  // the page has ~40 looping CSS decorations (bobbing fruit, waves, rain, spinning badges…); a block that is well off
  // screen gets .is-off, which pauses its loops (style.css), so the browser only animates what can be seen
  useEffect(() => {
    const blocks = document.querySelectorAll('main > *, main ~ .sdiv, .foot');
    const io = new IntersectionObserver(entries => entries.forEach(en => en.target.classList.toggle('is-off', !en.isIntersecting)),
      { rootMargin: '300px 0px' });
    blocks.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Loader onReveal={onReveal} />
      {/* blurred colour backdrop that shifts with each flavour */}
      <div className="backdrop" aria-hidden="true"><span className="blob b1" /><span className="blob b2" /><span className="blob b3" /></div>
      <Nav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main>
        <Hero started={started} />
        <Ribbon />
        <Juices />
        <Divider up="juices" />
        <Story />
        <Divider up="story" />
        <Menu />
        <Divider up="menu" />
        <IceCream />
        <Divider up="icecream" />
        <Love />
        <Divider up="love" />
        <Visit />
        <Divider up="visit" />
        <Finale />
      </main>
      <Divider up="finale" />
      <Footer />
    </>
  );
}
