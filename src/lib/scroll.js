// Lenis smooth scroll — one instance shared by the whole app
import Lenis from 'lenis';
import { reduceMotion } from './util.js';

let lenis = null;
export const getLenis = () => lenis;

export function initLenis() {
  if (lenis || reduceMotion) return lenis;
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  return lenis;
}

export const stopScroll = () => lenis && lenis.stop();
export const startScroll = () => lenis && lenis.start();

// smooth-scroll to an element (used when a page transition is not wanted)
export function scrollToEl(el, offset = -10) {
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

// jump instantly (behind a transition overlay)
export function jumpTo(y) {
  y = Math.max(0, y);
  if (lenis) { lenis.start(); lenis.scrollTo(y, { immediate: true, force: true }); lenis.stop(); }
  else scrollTo(0, y);
}
