/* VISIT — address, hours (open now in IST), map.
   Scroll: the info card slides in from the left with its details following,
   the map unrolls from the right; the Fruitbae logo pin stays still on the spot. */
import { useMemo, useRef } from 'react';
import { MAP_DIR, MAP_EMBED, ORDER_PROPS, PHONE, PHONE_LABEL } from '../data/content.js';
import { edgeOf } from '../lib/dividers.js';
import { gsap, useMotion } from '../lib/motion.js';
import { ClockIcon, GlobeIcon, PhoneIcon, PinIcon } from './Icons.jsx';

function openState() {
  try {
    const h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date());
    return h >= 12 ? ['Open now', ''] : ['Opens 12 PM', ' closed'];
  } catch (e) { return ['Open daily', '']; }
}

export default function Visit() {
  const [openText, openCls] = useMemo(openState, []);
  const sec = useRef(null);
  useMotion(sec, root => {
    const st = { trigger: root.querySelector('.visit__grid'), start: 'top 78%', toggleActions: 'play none none reverse' };
    const tl = gsap.timeline({ scrollTrigger: st });
    tl.from(root.querySelector('.visit__card'), { x: -90, autoAlpha: 0, duration: 1.1 })
      .from(root.querySelectorAll('.visit__card .info li, .visit__cta'), { x: -30, autoAlpha: 0, duration: .6, stagger: .08 }, '-=.6')
      .fromTo(root.querySelector('.visit__map'), { clipPath: 'inset(0% 0% 0% 100% round 34px)' }, { clipPath: 'inset(0% 0% 0% 0% round 34px)', duration: 1.2, ease: 'power3.inOut' }, 0.15);
  });

  const edge = edgeOf('visit');
  return (
    <section ref={sec} className={'visit' + edge.cls} id="visit" style={edge.style}>
      <div className="wrap visit__grid">
        <div className="visit__card">
          <img className="visit__logo" src="assets/img/logo.webp" alt="Fruitbae — Crush to Drink" />
          <h2 className="h2">FRUITBAE<sup>®</sup> | <em>Karur</em></h2>
          <p className="visit__type">Dessert restaurant · Juice bar</p>
          <ul className="info">
            <li><PinIcon /><div><b>Address</b><span>Valli's Corner, No: 210A/7, Mahatma Gandhi Salai, North, Karur, Tamil Nadu 639002</span></div></li>
            <li><ClockIcon /><div><b>Hours <em className={'open' + openCls}>{openText}</em></b><span>Monday – Sunday · 12 PM – 12 AM</span></div></li>
            <li><PhoneIcon /><div><b>Phone</b><a href={'tel:' + PHONE}>{PHONE_LABEL}</a></div></li>
            <li><GlobeIcon /><div><b>Website</b><a {...ORDER_PROPS}>fruitbae.com</a></div></li>
          </ul>
          <div className="visit__cta">
            <a className="btn btn--brand" href={MAP_DIR} target="_blank" rel="noopener">Get directions</a>
            <a className="btn btn--ghost" href={'tel:' + PHONE}>Call now</a>
          </div>
        </div>
        <div className="visit__map">
          <iframe title="Fruitbae Karur on Google Maps" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          {/* Fruitbae pin: logo in a brand-pink marker, bobbing, with a pulse ripple on the spot */}
          <span className="visit__spot" aria-hidden="true"><i /><i /></span>
          <span className="visit__pin" aria-hidden="true"><img src="assets/img/logo.webp" alt="" /></span>
        </div>
      </div>
    </section>
  );
}
