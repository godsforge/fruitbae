/* GSAP + ScrollTrigger, driven by the Lenis smooth scroll.
   Every component builds its animations inside useMotion(), which wraps them in a
   gsap.context — so all tweens and ScrollTriggers are reverted when it unmounts.
   With "reduce motion" on, nothing is animated and content simply shows. */
import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduceMotion } from './util.js';
import { getLenis } from './scroll.js';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 1 });
export { gsap, ScrollTrigger };

let linked = false;
export function linkLenis() {
  const lenis = getLenis();
  if (linked || !lenis) return;
  linked = true;
  lenis.on('scroll', ScrollTrigger.update);
}

// recompute trigger positions once layout has settled (loader gone, images in)
export function refreshMotion() {
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export function useMotion(scope, build, deps = []) {
  useLayoutEffect(() => {
    if (reduceMotion || !scope.current) return;
    const ctx = gsap.context(() => build(scope.current), scope);
    return () => ctx.revert();
  }, deps);   // eslint-disable-line react-hooks/exhaustive-deps
}

// shared entrance: rise + fade, replayed backwards when scrolling back above it
export const rise = (targets, trigger, { scrollTrigger: st = {}, ...opts } = {}) => gsap.from(targets, {
  y: 50, autoAlpha: 0, duration: 1, stagger: .1, ...opts,
  scrollTrigger: { trigger, start: 'top 82%', toggleActions: 'play none none reverse', ...st }
});
