'use client';

import { useEffect } from 'react';
import type Lenis from 'lenis';
import { whenIdle } from '@/lib/idle';

const headerH = () => document.querySelector<HTMLElement>('.top')!.offsetHeight;
const topOf = (el: Element) => Math.round(el.getBoundingClientRect().top + scrollY - headerH());

const load = () => Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);

function init([{ default: gsap }, { ScrollTrigger }, { default: Smooth }]: Awaited<ReturnType<typeof load>>) {
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  let lenis: Lenis | null = null;
  let settle = 0;
  let rest = scrollY; // Where the page last came to a stop.
  let intent = 0; // Which way the wheel last turned: 1 down, -1 up.

  const go = (y: number, quick = false) => {
    if (lenis) lenis.scrollTo(y, { duration: quick ? 0.7 : 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), lock: !quick });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };

  // Resting places: each section's top, plus every step of the skin model.
  const stops = () => {
    const out: number[] = [];
    for (const s of document.querySelectorAll<HTMLElement>('main > section')) {
      const t = topOf(s);
      const n = Number(s.dataset.steps || 1);
      const extra = s.offsetHeight - (innerHeight - headerH());
      if (n === 1 && extra > 40) return []; // Taller than the screen: scroll stays free.
      for (let i = 0; i < n; i++) out.push(Math.round(n > 1 ? t + (extra * i) / (n - 1) : t));
    }
    return out;
  };
  // Finish the move the visitor started: a light scroll goes on to the next stop, never back to the last one.
  const snap = () => {
    const list = stops();
    if (!list.length) return;
    const y = scrollY;
    const dir = intent || Math.sign(y - rest);
    intent = 0;
    const ahead = dir < 0 ? list.filter((s) => s < y - 3).pop() : list.find((s) => s > y + 3);
    const behind = dir < 0 ? list.find((s) => s >= y - 3) : list.filter((s) => s <= y + 3).pop();
    const target = behind !== undefined && Math.abs(y - behind) < 30 ? behind : ahead;
    rest = target ?? y;
    if (target !== undefined && Math.abs(target - y) > 3) go(target, true);
  };

  if (!reduce && fine) {
    lenis = new Smooth({ autoRaf: false, lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    lenis.on('virtual-scroll', ({ deltaY }: { deltaY: number }) => {
      if (deltaY) intent = Math.sign(deltaY);
    });
  }
  const raf = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const queue = () => {
    clearTimeout(settle);
    settle = window.setTimeout(snap, 130);
  };
  if (lenis) window.addEventListener('scroll', queue, { passive: true });

  const jump = (hash: string, push: boolean) => {
    const el = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!el) return false;
    go(topOf(el.closest('main > section') ?? el));
    if (push) history.pushState(null, '', hash);
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    return true;
  };
  const click = (e: MouseEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (a && jump(a.hash, true)) e.preventDefault();
  };
  const pop = () => {
    jump(location.hash || '#home', false);
  };
  document.addEventListener('click', click);
  window.addEventListener('popstate', pop);

  const ctx = gsap.context(() => {
    if (reduce) return;
    const enter = (trigger: string) => ({ trigger, start: 'top 90%', end: 'top 12%', scrub: 0.4 });
    // Walking in: the film opens from a round window while the lounge and corridor move into place.
    gsap.fromTo('.film', { clipPath: 'inset(16% 30% 16% 30% round 400px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: enter('#clinic') });
    gsap.from('.wk-a', { xPercent: -60, ease: 'none', scrollTrigger: enter('#clinic') });
    gsap.from('.wk-b', { yPercent: 70, ease: 'none', scrollTrigger: enter('#clinic') });
    // The treatment photograph opens like a door left ajar.
    gsap.fromTo('.tr-photo', { clipPath: 'inset(0% 47% 0% 47%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: enter('#treatments') });
    // The patients slide in from the right, then keep running.
    gsap.from('.vo-view', { xPercent: 34, ease: 'power2.out', scrollTrigger: enter('#stories') });
    gsap.utils.toArray<HTMLElement>('[data-lines]').forEach((h) => {
      gsap.from(h.querySelectorAll('.ln > span'), { yPercent: 108, duration: 1, ease: 'power4.out', stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 84%', once: true } });
    });
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  const first = location.hash ? window.setTimeout(() => jump(location.hash, false), 120) : 0;

  return () => {
    ctx.revert();
    clearTimeout(settle);
    clearTimeout(first);
    gsap.ticker.remove(raf);
    lenis?.destroy();
    window.removeEventListener('scroll', queue);
    document.removeEventListener('click', click);
    window.removeEventListener('popstate', pop);
  };
}

/* Anchors and scrolling work natively until this arrives. */
export default function Motion() {
  useEffect(() => {
    let dead = false;
    let stop = () => {};
    const cancel = whenIdle(() => {
      load()
        .then((m) => {
          if (!dead) stop = init(m);
        })
        .catch(() => {});
    });
    return () => {
      dead = true;
      cancel();
      stop();
    };
  }, []);
  return null;
}
