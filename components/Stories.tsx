'use client';

import { useEffect, useRef } from 'react';
import { STORIES } from '@/lib/data';

/* The patients run past without stopping. Holding or dragging moves them by hand; keyboard focus holds them still. */
export default function Stories() {
  const view = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = view.current!;
    const r = row.current!;
    const run = () => r.getAnimations()[0];
    let x: number | null = null;

    const down = (e: PointerEvent) => {
      if (!run() || e.button) return;
      x = e.clientX;
      v.setPointerCapture(e.pointerId);
      v.classList.add('held');
    };
    const drag = (e: PointerEvent) => {
      const a = run();
      if (x === null || !a) return;
      const total = Number(a.effect!.getComputedTiming().duration);
      // One full loop is the distance from the first card to its copy.
      const loop = (r.children[STORIES.length] as HTMLElement).offsetLeft - (r.children[0] as HTMLElement).offsetLeft;
      a.currentTime = (((Number(a.currentTime) + ((x - e.clientX) / loop) * total) % total) + total) % total;
      x = e.clientX;
    };
    const up = () => {
      x = null;
      v.classList.remove('held');
    };
    const io = new IntersectionObserver(([e]) => v.classList.toggle('away', !e.isIntersecting));
    io.observe(v);
    v.addEventListener('pointerdown', down);
    v.addEventListener('pointermove', drag);
    v.addEventListener('pointerup', up);
    v.addEventListener('pointercancel', up);
    return () => {
      io.disconnect();
      v.removeEventListener('pointerdown', down);
      v.removeEventListener('pointermove', drag);
      v.removeEventListener('pointerup', up);
      v.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
      <div className="vo-view" ref={view} tabIndex={0} role="group" aria-label="What our patients say">
        <div className="vo-row" ref={row}>
          {[0, 1].map((copy) =>
            STORIES.map((s) => (
              <figure key={s.name + copy} className={copy ? 'vo vo-again' : 'vo'} aria-hidden={copy ? true : undefined}>
                <div className="vo-p">
                  <img src={`/img/b-${s.img}.webp`} alt={copy ? '' : `${s.name} at Lumina Aesthetics Clinic`} width={480} height={480} loading="lazy" decoding="async" draggable={false} />
                </div>
                <div className="vo-q">
                  <svg className="vo-m" viewBox="0 0 28 20" aria-hidden="true">
                    <path d="M11.5 0v3.1C8.3 4.4 6.6 6.4 6.4 9h5.1v11H0v-9.6C0 4.900 3.900 1.200 11.500 0ZM28 0v3.100C24.800 4.400 23.100 6.400 22.900 9H28v11H16.500v-9.600C16.500 4.900 20.400 1.200 28 0Z" />
                  </svg>
                  <blockquote>“{s.quote}”</blockquote>
                  <figcaption>
                    <strong>{s.name}</strong>
                    <span>{s.about}</span>
                  </figcaption>
                </div>
              </figure>
            )),
          )}
        </div>
      </div>
  );
}
