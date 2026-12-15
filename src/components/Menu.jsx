/* MENU — beyond the glass.
   Scroll: headline rises, then the photo tiles unveil one by one like a dessert counter
   being uncovered (clip wipe + the photo settling). */
import { useRef } from 'react';
import { TILES } from '../data/content.js';
import { EL } from '../lib/util.js';
import { edgeOf } from '../lib/dividers.js';
import { ScrollTrigger, gsap, rise, useMotion } from '../lib/motion.js';

// the fruit that pops out when a menu tile is tapped
const TILE_FRUIT = { 't-a': 'ic-sundae,cherry,strawberry', 't-b': 'strawberries,kiwi,mango', 't-c': 'ic-mocha,ic-chocchip', 't-d': 'ic-chocolate,strawberry,cherries', 't-e': 'strawberry,cherry,orange-slice', 't-f': 'mango,orange-slice', 't-g': 'lime,mint,orange-slice' };

export default function Menu() {
  const sec = useRef(null);
  useMotion(sec, root => {
    rise(root.querySelectorAll('.menu__head > *'), root.querySelector('.menu__head'), { y: 60, stagger: .1 });
    const tiles = [...root.querySelectorAll('.tile')];
    const hidden = { clipPath: 'inset(35% 0% 0% 0% round 26px)', autoAlpha: 0, y: 50 };
    gsap.set(tiles, hidden);
    gsap.set(tiles.map(t => t.firstElementChild), { scale: 1.22 });
    ScrollTrigger.batch(tiles, {
      start: 'top 88%',
      onEnter: b => {
        gsap.to(b, { clipPath: 'inset(0% 0% 0% 0% round 26px)', autoAlpha: 1, y: 0, duration: 1.1, stagger: .1, ease: 'power3.inOut', overwrite: true,
          onComplete() { b.forEach(t => t.classList.add('in')); } });
        gsap.to(b.map(t => t.firstElementChild), { scale: 1, duration: 1.4, stagger: .1, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
      },
      onLeaveBack: b => {
        b.forEach(t => t.classList.remove('in'));
        gsap.to(b, { ...hidden, duration: .5, stagger: .04, ease: 'power2.in', overwrite: true });
        gsap.set(b.map(t => t.firstElementChild), { scale: 1.22 });
      }
    });
    // the head drifts up a little as the section leaves
    gsap.to(root.querySelector('.menu__head'), { y: -50, ease: 'none', scrollTrigger: { trigger: root, start: 'bottom 85%', end: 'bottom top', scrub: true } });
  });

  const edge = edgeOf('menu');
  return (
    <section ref={sec} className={'menu' + edge.cls} id="menu" style={edge.style}>
      <img className="menu__deco d1" src={EL('strawberries')} alt="" data-speed="0.18" />
      <img className="menu__deco d2" src={EL('cherries')} alt="" data-speed="-0.12" />
      <img className="menu__deco d3" src={EL('lime-2')} alt="" data-speed="0.25" />
      <div className="wrap">
        <div className="menu__head">
          <p className="eyebrow">Beyond the glass</p>
          <h2 className="h2">Sweet, cold &amp; <em>made to share.</em></h2>
          <p className="lead">Faloodas, sundaes, smoothie bowls, waffles and comfort bites — the things Karur keeps coming back for.</p>
        </div>
        <div className="bento">
          {TILES.map(t => (
            <figure key={t.cls} className={'tile ' + t.cls} data-fruits={TILE_FRUIT[t.cls]} style={{ '--d': t.d, '--c': t.c }}>
              <img src={t.img} alt={t.alt} loading="lazy" />
              <figcaption><b>{t.title}</b><span>{t.sub}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
