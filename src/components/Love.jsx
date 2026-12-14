/* LOVED IN KARUR — Google reviews.
   Scroll: the score card lifts in and counts up (stars fill, bars grow),
   the topics pop on like bubbles in a soda. */
import { useRef } from 'react';
import { BARS, TOPICS } from '../data/content.js';
import { EL, clamp } from '../lib/util.js';
import { edgeOf } from '../lib/dividers.js';
import { ScrollTrigger, gsap, rise, useMotion } from '../lib/motion.js';

const countUp = el => {
  const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), t0 = performance.now(), d = 1600;
  const step = t => {
    const p = clamp((t - t0) / d, 0, 1);
    el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

export default function Love() {
  const sec = useRef(null);
  useMotion(sec, root => {
    const card = root.querySelector('.love__score');
    gsap.from(card, { y: 90, rotate: -3, autoAlpha: 0, duration: 1.2, scrollTrigger: { trigger: card, start: 'top 82%', toggleActions: 'play none none reverse' } });
    // stars fill + bars grow + numbers count whenever the card is reached — also when a page
    // transition or a fast scroll lands past it (end: 'max' keeps it "on" all the way down)
    ScrollTrigger.create({
      trigger: card, start: 'top 82%', end: 'max',
      onToggle: self => {
        if (self.isActive && !card.classList.contains('in')) { card.classList.add('in'); card.querySelectorAll('.count').forEach(countUp); }
        else if (!self.isActive) card.classList.remove('in');
      }
    });
    rise(root.querySelectorAll('.love__topics > .h2, .love__topics > .lead'), root.querySelector('.love__topics'), { y: 50, stagger: .1 });
    gsap.from(root.querySelectorAll('.topics li'), {
      scale: .4, y: 30, autoAlpha: 0, duration: .7, stagger: .06, ease: 'back.out(2)', clearProps: 'transform',   // keeps the CSS hover tilt
      scrollTrigger: { trigger: root.querySelector('.topics'), start: 'top 88%', toggleActions: 'play none none reverse' }
    });
  });

  const edge = edgeOf('love');
  return (
    <section ref={sec} className={'love' + edge.cls} id="love" style={edge.style}>
      <div className="wrap love__grid">
        <div className="love__score">
          <p className="eyebrow">Loved in Karur</p>
          <div className="score"><b className="count" data-to="4.6" data-dec="1">4.6</b><span>/5</span></div>
          <div className="stars" style={{ '--r': 4.6 }} aria-label="Rated 4.6 out of 5"><span>★★★★★</span><span className="stars__fill">★★★★★</span></div>
          <p className="love__meta"><b className="count" data-to="885">885</b>+ Google reviews</p>
          <div className="bars" aria-label="Rating breakdown">
            {BARS.map(([l, w, n]) => <div key={l}><span>{l}</span><i style={{ '--w': w }} /><em>{n}</em></div>)}
          </div>
        </div>
        <div className="love__topics">
          <h2 className="h2">What people<br /><em>talk about.</em></h2>
          <p className="lead">Topics that pop up most in Fruitbae Karur's Google reviews.</p>
          <ul className="topics">
            {TOPICS.map(([img, label, n]) => <li key={label}><img src={EL(img)} alt="" />{label} <small>{n}</small></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
