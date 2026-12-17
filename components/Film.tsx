'use client';

import { useEffect, useRef } from 'react';

/* The clinic's own branding film, muted, trimmed to the consultations and treatments, playing only while on screen. */
export default function Film() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const FROM = 12.6;
    const TO = 51;
    const loop = () => {
      if (v.currentTime > TO) v.currentTime = FROM;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = `/media/clinic.mp4#t=${FROM}`;
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.04 },
    );
    io.observe(v);
    v.addEventListener('timeupdate', loop);
    return () => {
      io.disconnect();
      v.removeEventListener('timeupdate', loop);
    };
  }, []);
  return (
    <div className="film">
      <video ref={ref} poster="/img/c-film.webp" width={1920} height={1080} muted playsInline loop preload="none" disablePictureInPicture aria-label="Consultations and treatments inside the Lumina clinic in Legian" />
    </div>
  );
}
