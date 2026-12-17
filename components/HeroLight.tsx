'use client';

import { useEffect, useRef } from 'react';
import { whenIdle } from '@/lib/idle';
import type { Relight } from '@/lib/relight';

/* Relights the hero photograph in a worker, so it never competes with scrolling or taps.
   Browsers without offscreen canvas draw on the page instead. Any failure leaves the plain photograph on show. */
async function mount(canvas: HTMLCanvasElement, reduce: boolean, drawn: () => void): Promise<Relight | null> {
  const photo = new URL('/img/hero.webp', location.href).href;
  const depth = new URL('/img/hero-depth.webp', location.href).href;
  if ('transferControlToOffscreen' in canvas && typeof Worker !== 'undefined') {
    const w = new Worker(new URL('../lib/relight.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = drawn;
    const off = canvas.transferControlToOffscreen();
    w.postMessage(['init', off, photo, depth, reduce], [off]);
    return {
      size: (...a) => w.postMessage(['size', ...a]),
      aim: (...a) => w.postMessage(['aim', ...a]),
      run: (v) => w.postMessage(['run', v]),
      dispose: () => w.terminate(),
    };
  }
  const { createRelight } = await import('@/lib/relight');
  const r = await createRelight(canvas, photo, depth, reduce);
  return r && { ...r, size: (...a) => { r.size(...a); drawn(); } };
}

export default function HeroLight() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false;
    let cleanup = () => {};

    const start = async () => {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      el.appendChild(canvas);
      const light = await mount(canvas, reduce, () => canvas.classList.add('on')).catch(() => null);
      if (!light || dead) {
        light?.dispose();
        canvas.remove();
        return;
      }
      let visible = true;
      const ro = new ResizeObserver(([e]) => {
        const { width, height } = e.contentRect;
        if (width && height) light.size(width, height, Math.min(devicePixelRatio, 1.75));
      });
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        light.run(visible);
      });
      const onMove = (ev: PointerEvent) => {
        if (reduce || !visible) return;
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width;
        const y = 1 - (ev.clientY - r.top) / r.height;
        light.aim(x, y, (x - 0.5) * 0.022, (y - 0.5) * 0.016);
      };
      // On touch screens the lamp crosses the face as the page scrolls.
      const fine = matchMedia('(pointer: fine)');
      const onScroll = () => {
        if (reduce || !visible || fine.matches) return;
        const k = Math.min(1, scrollY / innerHeight);
        light.aim(0.2 + k * 0.75, 0.82 - k * 0.35, 0, k * 0.02);
      };
      ro.observe(el);
      io.observe(el);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });

      cleanup = () => {
        ro.disconnect();
        io.disconnect();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', onScroll);
        light.dispose();
        canvas.remove();
      };
    };

    const cancel = whenIdle(() => void start());
    return () => {
      dead = true;
      cancel();
      cleanup();
    };
  }, []);

  return <div ref={host} className="hero-gl" />;
}
