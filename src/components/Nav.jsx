import { useEffect, useState } from 'react';
import { NAV, ORDER_PROPS, PHONE } from '../data/content.js';
import { PhoneIcon } from './Icons.jsx';

export default function Nav({ menuOpen, setMenuOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const sections = NAV.map(([id]) => document.getElementById(id)).filter(Boolean);
    let queued = 0;
    const update = () => {
      queued = 0;
      setScrolled(scrollY > 40);
      let a = sections[0];
      sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .45) a = s; });
      setActive(a.id);
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(update); };   // once per frame
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(queued); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, []);

  return (
    <header className={'nav' + (scrolled ? ' scrolled' : '')} id="nav">
      <a href="#home" className="nav__brand" aria-label="Fruitbae home">
        <img src="assets/img/logo.webp" alt="Fruitbae logo" width="44" height="44" />
        <span>FRUITBAE<sup>®</sup><small>Karur</small></span>
      </a>
      <nav className={'nav__links' + (menuOpen ? ' open' : '')} aria-label="Main">
        {NAV.map(([id, label]) => <a key={id} href={'#' + id} className={active === id ? 'is-active' : undefined}>{label}</a>)}
      </nav>
      <div className="nav__actions">
        <a className="icon-btn" href={'tel:' + PHONE} aria-label="Call Fruitbae Karur"><PhoneIcon /></a>
        <a className="btn btn--light" {...ORDER_PROPS}>Order Online</a>
        <button className="burger" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}><span /><span /></button>
      </div>
    </header>
  );
}
