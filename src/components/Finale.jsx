/* BIG CTA + footer.
   Scroll: "Crush to Drink." words spring up (CSS, on the .in class), the line and the
   button follow; the fruit rain falls faster than the page (parallax). */
import { useRef } from 'react';
import { ICE, JUICES, MAP_DIR, NAV, ORDER_PROPS, PHONE, PHONE_LABEL } from '../data/content.js';
import { EL } from '../lib/util.js';
import { edgeOf } from '../lib/dividers.js';
import { gsap, useMotion } from '../lib/motion.js';
import FruitRain from './FruitRain.jsx';

export function Finale() {
  const sec = useRef(null);
  useMotion(sec, root => {
    gsap.from(root.querySelectorAll('.finale__sub, .finale > .btn'), {
      y: 40, autoAlpha: 0, duration: 1, stagger: .15, delay: .45,
      scrollTrigger: { trigger: root, start: 'top 70%', toggleActions: 'play none none reverse' }
    });
    gsap.fromTo(root.querySelector('.finale__rain'), { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  const edge = edgeOf('finale');
  return (
    <section ref={sec} className={'finale' + edge.cls} id="finale" style={edge.style}>
      <FruitRain className="finale__rain" />
      <h2 className="finale__title"><span>Crush</span><span>to</span><span>Drink.</span></h2>
      <p className="finale__sub">Come thirsty. Leave happy. Fruitbae, MG Salai, Karur.</p>
      <a className="btn btn--light btn--lg" {...ORDER_PROPS}>Order your crush</a>
    </section>
  );
}

// the extended footer: brand + order, quick links, favourites, visit details, giant wordmark
export function Footer() {
  const foot = useRef(null);
  useMotion(foot, root => {
    const st = { trigger: root, start: 'top 88%', toggleActions: 'play none none reverse' };
    gsap.from(root.querySelectorAll('.foot__col'), { y: 40, autoAlpha: 0, duration: .9, stagger: .1, scrollTrigger: st });
    gsap.from(root.querySelectorAll('.foot__mark span'), { yPercent: 110, duration: 1.1, stagger: .05, ease: 'power4.out',
      scrollTrigger: { trigger: root.querySelector('.foot__mark'), start: 'top 98%', toggleActions: 'play none none reverse' } });
    gsap.from(root.querySelector('.foot__bar'), { autoAlpha: 0, duration: .8, delay: .3, scrollTrigger: st });
  });
  const favJuices = JUICES.slice(0, 4), favIce = ICE.slice(0, 3);
  return (
    <footer ref={foot} className="foot">
      <img className="foot__fruit f1" src={EL('orange-slice')} alt="" data-speed="0.12" loading="lazy" />
      <img className="foot__fruit f2" src={EL('strawberry')} alt="" data-speed="-0.1" loading="lazy" />
      <div className="wrap">
        <div className="foot__grid">
          <div className="foot__col foot__brandcol">
            <a href="#home" className="nav__brand"><img src="assets/img/logo.webp" alt="Fruitbae logo" width="48" height="48" /><span>FRUITBAE<sup>®</sup><small>Karur</small></span></a>
            <p className="foot__blurb">Fresh-crushed juices, faloodas, sundaes and scoops — poured to order at Valli's Corner, MG Salai.</p>
            <div className="foot__cta">
              <a className="btn btn--brand btn--sm" {...ORDER_PROPS}>Order online</a>
              <a className="btn btn--ghost btn--sm" href={'tel:' + PHONE}>Call us</a>
            </div>
          </div>
          <nav className="foot__col" aria-label="Footer">
            <h3>Explore</h3>
            <ul>
              {NAV.map(([id, label]) => <li key={id}><a href={'#' + id}>{label}</a></li>)}
              <li><a href="#love">Reviews</a></li>
            </ul>
          </nav>
          <div className="foot__col">
            <h3>Favourites</h3>
            <ul>
              {favJuices.map(j => <li key={j.name}><a href="#juices">{j.name}</a></li>)}
              {favIce.map(f => <li key={f.name}><a href="#icecream">{f.name}</a></li>)}
            </ul>
          </div>
          <div className="foot__col">
            <h3>Visit</h3>
            <ul className="foot__info">
              <li>Valli's Corner, No: 210A/7,<br />Mahatma Gandhi Salai, North,<br />Karur, Tamil Nadu 639002</li>
              <li><b>Open daily</b> · 12 PM – 12 AM</li>
              <li><a href={'tel:' + PHONE}>{PHONE_LABEL}</a></li>
              <li><a href={MAP_DIR} target="_blank" rel="noopener">Get directions →</a></li>
            </ul>
          </div>
        </div>
        <p className="foot__mark" aria-hidden="true">{'FRUITBAE'.split('').map((c, i) => <span key={i}>{c}</span>)}</p>
        <div className="foot__bar">
          <p>© {new Date().getFullYear()} Fruitbae Karur. Crush to Drink.</p>
          <p>Dessert restaurant · Juice bar</p>
          <a href="#home" className="foot__top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}