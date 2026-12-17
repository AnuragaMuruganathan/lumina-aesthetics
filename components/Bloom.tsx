'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

export type Pic = { img: string; w: number; h: number; pos: string; alt: string };

/* Swaps photographs with a soft circle of light that opens from a given point. */
export default function Bloom({ pics, index, origin = '50% 50%', sizes }: { pics: Pic[]; index: number; origin?: string; sizes: string }) {
  const [pair, setPair] = useState({ from: index, to: index });
  const top = useRef<HTMLDivElement>(null);

  if (pair.to !== index) setPair({ from: pair.to, to: index });

  useEffect(() => {
    const el = top.current;
    if (!el || pair.from === pair.to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = el.animate([{ '--r': '0%' }, { '--r': '150%' }] as unknown as Keyframe[], { duration: 950, easing: 'cubic-bezier(.3,0,.15,1)' });
    const im = el.firstElementChild?.animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 1300, easing: 'cubic-bezier(.16,1,.3,1)' });
    return () => {
      a.cancel();
      im?.cancel();
    };
  }, [pair]);

  const pic = (i: number, alt: string) => (
    <Image key={pics[i].img} src={`/img/${pics[i].img}.webp`} alt={alt} width={pics[i].w} height={pics[i].h} sizes={sizes} loading="lazy" style={{ objectPosition: pics[i].pos }} />
  );
  return (
    <div className="bloom">
      <div>{pic(pair.from, '')}</div>
      <div ref={top} className="bloom-top" style={{ '--o': origin } as React.CSSProperties}>
        {pic(pair.to, pics[pair.to].alt)}
      </div>
    </div>
  );
}
