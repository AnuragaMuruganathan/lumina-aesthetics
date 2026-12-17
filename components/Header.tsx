'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { BOOK, NAV } from '@/lib/data';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -49% 0px' },
    );
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const wide = matchMedia('(min-width: 1180px)');
    const close = () => setOpen(false);
    document.addEventListener('keydown', esc);
    wide.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', esc);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header className={open ? 'top open' : 'top'}>
      <a className="logo" href="#home" aria-label="Lumina Aesthetics Clinic, home" onClick={() => setOpen(false)}>
        <Image src="/img/logo.webp" alt="" width={300} height={170} priority />
      </a>
      <button type="button" className="burger" aria-expanded={open} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <span />
        <span />
      </button>
      <nav id="nav" aria-label="Main">
        <ul>
          {NAV.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a className="btn btn-dark" href={`${BOOK}/services`} target="_blank" rel="noopener">
          Book Your Treatment
        </a>
      </nav>
    </header>
  );
}
