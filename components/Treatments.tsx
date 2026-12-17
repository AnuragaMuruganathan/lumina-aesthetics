'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import Bloom from './Bloom';
import { TREATMENTS } from '@/lib/data';

/* The whole menu at once, around one photograph. On smaller screens each area becomes its own card. */
export default function Treatments() {
  const [i, setI] = useState(0);
  const warm = useRef(false);
  const preload = () => {
    if (warm.current) return;
    warm.current = true;
    TREATMENTS.forEach((t) => (new window.Image().src = `/img/${t.img}.webp`));
  };
  const side = i % 2 ? '100%' : '0%';
  return (
    <section id="treatments" aria-labelledby="tr-h" onPointerEnter={(e) => e.pointerType === 'mouse' && preload()}>
      <div className="tr-mid">
        <h2 id="tr-h" data-lines>
          <span className="ln"><span>Our </span></span>
          <span className="ln"><span>Treatments</span></span>
        </h2>
        <div className="tr-photo">
          <Bloom pics={TREATMENTS} index={i} origin={`${side} ${25 + Math.floor(i / 2) * 20}%`} sizes="30vw" />
        </div>
        <p className="tr-now" key={i}>{TREATMENTS[i].text}</p>
      </div>
      <div className="tr-list">
        {TREATMENTS.map((t, j) => (
          <article
            key={t.name}
            className={j === i ? 'tr on' : 'tr'}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setI(j)}
            onFocus={() => setI(j)}
            onClick={() => setI(j)}
          >
            <div className="tr-pic">
              <Image src={`/img/${t.img}.webp`} alt={t.alt} width={t.w} height={t.h} loading="lazy" sizes="(max-height: 499px) 30vw, (max-width: 900px) 78vw, 1px" style={{ objectPosition: t.pos }} />
            </div>
            <h3>{t.name}</h3>
            <p>{t.text}</p>
            <ul>
              {t.links.map(([n, h]) => (
                <li key={n}>
                  <a href={h} target="_blank" rel="noopener">{n}</a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
