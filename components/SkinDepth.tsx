'use client';

import { useEffect, useRef, useState } from 'react';
import { DEPTH } from '@/lib/data';
import type { SkinScene } from '@/lib/skinScene';

const headerH = () => (document.querySelector('.top') as HTMLElement).offsetHeight;

export default function SkinDepth() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sec = section.current!;
    const host = stage.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scene: SkinScene | null = null;
    let dead = false;
    let loading = false;
    let visible = false;

    const read = () => {
      const pin = sec.firstElementChild as HTMLElement;
      const span = sec.offsetHeight - pin.offsetHeight;
      const p = Math.min(1, Math.max(0, (headerH() - sec.getBoundingClientRect().top) / Math.max(1, span)));
      const raw = p * (DEPTH.length - 1);
      const i = Math.floor(raw);
      // Rest on each layer, travel between them.
      const t = Math.min(1, Math.max(0, (raw - i - 0.2) / 0.6));
      scene?.set(reduce ? Math.round(raw) : i + t * t * (3 - 2 * t));
      setActive(Math.round(raw));
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || loading) return;
        loading = true;
        near.disconnect();
        import('@/lib/skinScene')
          .then((m) => m.createSkinScene(host, reduce))
          .then((s) => {
            if (dead) return s.dispose();
            scene = s;
            host.classList.add('ready');
            read();
            s.run(visible);
          })
          .catch(() => host.classList.add('failed'));
      },
      { rootMargin: '65% 0px' },
    );
    near.observe(sec);
    const vis = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      scene?.run(visible);
    });
    vis.observe(sec);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      scene?.point((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    };
    sec.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', read, { passive: true });
    read();
    return () => {
      dead = true;
      near.disconnect();
      vis.disconnect();
      sec.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', read);
      scene?.dispose();
    };
  }, []);

  const to = (i: number) => {
    const sec = section.current!;
    const pin = sec.firstElementChild as HTMLElement;
    const y = sec.getBoundingClientRect().top + scrollY - headerH() + ((sec.offsetHeight - pin.offsetHeight) * i) / (DEPTH.length - 1);
    window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <section id="depth" ref={section} data-steps={DEPTH.length} aria-labelledby="depth-h">
      <div className="pin">
        <div className="depth-copy">
          <h2 id="depth-h">Where Each Treatment Works</h2>
          <ol className="steps">
            {DEPTH.map((d, i) => (
              <li key={d.name} className={i === active ? 'on' : undefined}>
                <button type="button" aria-expanded={i === active} aria-controls={`d${i}`} onClick={() => to(i)}>
                  <span className="st-n">{d.name}</span>
                  <span className="st-l">{d.layer}</span>
                </button>
                <div className="st-body" id={`d${i}`} inert={i !== active}>
                  <div>
                    <p>{d.text}</p>
                    <p className="st-price">{d.price}</p>
                    <a href={d.href} target="_blank" rel="noopener" className="more">
                      Read About {d.name}
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="note">Illustrative model. Your doctor decides placement at consultation.</p>
        </div>
        <div className="stage" ref={stage} role="img" aria-label={`3D model of skin opened at the layer where ${DEPTH[active].name} works: ${DEPTH[active].layer.toLowerCase()}`} />
      </div>
    </section>
  );
}
