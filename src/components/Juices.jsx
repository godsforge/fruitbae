/* JUICES — two rows of cut-out glasses drift slowly left → right (pause on hover).
   Each product stands on a juice-coloured plinth with its fruit behind it, the Fruitbae logo
   on the glass and its name below. Tapping one zooms it big into the 3D glass that pours
   that juice (ice, orange half, straw + umbrella, "Add more ice" — same as the home page). */
import { useEffect, useRef, useState } from 'react';
import { JUICES, ORDER_PROPS } from '../data/content.js';
import { reduceMotion } from '../lib/util.js';
import { load3D } from '../lib/three.js';
import { startScroll, stopScroll } from '../lib/scroll.js';
import { edgeOf } from '../lib/dividers.js';
import { gsap, useMotion } from '../lib/motion.js';
import { StarFruitClose } from './Icons.jsx';
import FruitBackdrop from './FruitBackdrop.jsx';
import { ICE } from '../lib/burst.js';
import { leaveModal, pushModal, useModalBack } from '../lib/history.js';

const ROWS = [JUICES.filter((_, i) => i % 2 === 0), JUICES.filter((_, i) => i % 2 === 1)];

function Product({ j, onOpen, hidden }) {
  return (
    <li className="jp" style={{ '--juice': j.color, '--juice2': j.color2 }} aria-hidden={hidden || undefined}>
      <button className="jp__btn" type="button" aria-haspopup="dialog" tabIndex={hidden ? -1 : undefined} onClick={e => onOpen(j, e.currentTarget)}>
        <span className="jp__stage">
          <span className="jp__plinth" />
          <img className="jp__fruit jp__fruit--a" src={j.fruit[0]} alt="" loading="lazy" />
          <img className="jp__fruit jp__fruit--b" src={j.fruit[1]} alt="" loading="lazy" />
          <span className="jp__glass">
            <img src={j.img} alt={j.alt} loading="lazy" draggable="false" />
            <img className="jp__logo" src="assets/img/logo.png" alt="" />
          </span>
        </span>
        <span className="jp__name">{j.name}</span>
        <span className="jp__cta">Tap to pour in 3D</span>
      </button>
    </li>
  );
}

export default function Juices() {
  const [juice, setJuice] = useState(null);        // the juice shown in the dialog
  const [shown, setShown] = useState(false);       // dialog mounted (not hidden)
  const [closed, setClosed] = useState(true);      // shrunk back into its product
  const [inset, setInset] = useState({});
  const [status, setStatus] = useState('');
  const [iceLeft, setIceLeft] = useState(12);
  const canvas = useRef(null), pct = useRef(null), closeBtn = useRef(null), dialog = useRef(null);
  const viewer = useRef(null), loading = useRef(null), lastBtn = useRef(null), openId = useRef(0), sec = useRef(null);

  const getViewer = () => loading.current || (loading.current = load3D()
    .then(m => m.createViewer(canvas.current, { extras: true, onProgress: p => { if (pct.current) pct.current.textContent = Math.round(Math.min(1, p) * 100); } }))
    .then(v => (viewer.current = v))
    .catch(e => { loading.current = null; throw e; }));

  // the overlay grows out of the clicked glass, and shrinks back into it on close
  const cardInset = btn => {
    const r = (btn.querySelector('.jp__glass') || btn).getBoundingClientRect();
    return { '--ct': r.top + 'px', '--cl': r.left + 'px', '--cr': (innerWidth - r.right) + 'px', '--cb': (innerHeight - r.bottom) + 'px' };
  };

  async function open(j, btn) {
    const id = ++openId.current;
    lastBtn.current = btn;
    sec.current.classList.add('is-paused');          // freeze the rows so the glass can grow from where it is
    btn.classList.add('is-picked');
    setJuice(j); setInset(cardInset(btn)); setIceLeft(12);
    if (pct.current) pct.current.textContent = '0';
    setShown(true); setClosed(true);
    pushModal('jv');                                  // Back closes the glass
    document.documentElement.classList.add('jv-open');
    stopScroll();
    requestAnimationFrame(() => requestAnimationFrame(() => setClosed(false)));
    setStatus('Loading the glass…');
    try {
      await getViewer();
      await new Promise(r => setTimeout(r, reduceMotion ? 0 : 450));   // let the zoom land first
      if (id !== openId.current) return;
      setStatus('');
      viewer.current.open({ c1: j.color, c2: j.color2, juice: j.juice });
    } catch (e) {
      setStatus('The 3D glass could not load. Please try again.');
    }
    closeBtn.current?.focus();
  }

  function close() {
    if (!shown) return;
    openId.current++;
    const btn = lastBtn.current;
    if (btn) setInset(cardInset(btn));
    setClosed(true);
    setTimeout(() => {
      setShown(false);
      viewer.current?.close();
      document.documentElement.classList.remove('jv-open');
      btn?.classList.remove('is-picked');
      sec.current?.classList.remove('is-paused');
      startScroll();
      btn?.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 600);
  }

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape' && shown) leaveModal('jv', close); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  useModalBack('jv', shown, close);

  // scroll in: headline rises; the two rows slide in from opposite sides
  useMotion(sec, root => {
    const head = root.querySelector('.juices__head'), st = { trigger: head, start: 'top 85%', toggleActions: 'play none none reverse' };
    gsap.from(head.querySelector('.eyebrow'), { x: -40, autoAlpha: 0, duration: .8, scrollTrigger: st });
    gsap.from(head.querySelector('.h2'), { y: 70, autoAlpha: 0, duration: 1.1, scrollTrigger: st });
    gsap.from(head.querySelector('.lead'), { y: 30, autoAlpha: 0, duration: 1, delay: .2, scrollTrigger: st });
    root.querySelectorAll('.jrow').forEach((row, i) => gsap.from(row, {
      xPercent: i ? 30 : -30, autoAlpha: 0, duration: 1.3, ease: 'power3.out',
      scrollTrigger: { trigger: row, start: 'top 92%', toggleActions: 'play none none reverse' }
    }));
  });

  const trapFocus = e => {
    if (e.key !== 'Tab') return;
    const f = [...dialog.current.querySelectorAll('button:not([disabled]), a[href]')], first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const edge = edgeOf('juices');
  return (
    <>
      <section ref={sec} className={'juices' + edge.cls} id="juices" style={edge.style}>
        <div className="wrap">
          <div className="juices__head">
            <p className="eyebrow">The juice bar</p>
            <h2 className="h2">Pick your <em>crush.</em></h2>
            <p className="lead">Every glass poured fresh at Fruitbae Karur. Tap a juice to watch it poured into a 3D glass.</p>
          </div>
        </div>
        {ROWS.map((row, r) => (
          <div key={r} className={'jrow jrow--' + r}>
            {/* the list is repeated once so the strip loops without a gap */}
            <ul className="jrow__track" style={{ '--n': row.length }}>
              {[0, 1].map(copy => row.map(j => <Product key={copy + j.name} j={j} onOpen={open} hidden={copy === 1} />))}
            </ul>
          </div>
        ))}
      </section>

      {/* 3D juice viewer */}
      <div className={'jv' + (closed ? ' is-closed' : '')} ref={dialog} data-fruits={juice?.burst?.join(',') || undefined} role="dialog" aria-modal="true" aria-labelledby="jvName" hidden={!shown} onKeyDown={trapFocus}
        style={{ ...inset, ...(juice ? { '--jv1': `color-mix(in srgb, ${juice.color} 12%, #fff)`, '--jv2': juice.color } : {}) }}>
        <FruitBackdrop fruits={juice?.fruit || []} id={juice?.name} />
        <div className="jv__stage"><canvas className="jv__canvas" ref={canvas} /><p className="jv__status" hidden={!status}>{status}</p></div>
        <div className="jv__info">
          <p className="eyebrow">Fresh from the juice bar</p>
          <h2 className="jv__name" id="jvName">{juice?.name || 'Juice'}</h2>
          <p className="jv__desc">{juice?.desc}</p>
          <p className="jv__fill"><b ref={pct}>0</b>% poured</p>
          <p className="jv__hint">Drag to turn the glass · scroll or pinch to zoom</p>
          <div className="jv__actions">
            <button className="btn btn--brand" type="button" onClick={() => { viewer.current?.replay(); setIceLeft(12); }}>Pour again</button>
            <button className="btn btn--ghost" type="button" disabled={!iceLeft} data-fruits={iceLeft ? ICE : undefined} onClick={() => setIceLeft(viewer.current?.addIce(2) ?? 0)}>{iceLeft ? 'Add more ice' : 'Full of ice!'}</button>
            <a className="btn btn--ghost" {...ORDER_PROPS}>Order online</a>
          </div>
        </div>
        <button className="jv__close" type="button" ref={closeBtn} aria-label="Close 3D view" onClick={() => leaveModal('jv', close)}><StarFruitClose /></button>
      </div>
    </>
  );
}
