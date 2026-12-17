'use client';

import { useEffect, useState } from 'react';

/* Opening status in Bali time, filled in after hydration. */
export default function Hours() {
  const [now, setNow] = useState<{ sun: boolean; open: boolean } | null>(null);
  useEffect(() => {
    const read = () => {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Makassar', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const g = (t: string) => p.find((x) => x.type === t)!.value;
      const sun = g('weekday') === 'Sun';
      const m = (Number(g('hour')) % 24) * 60 + Number(g('minute'));
      setNow({ sun, open: sun ? m >= 630 && m < 1020 : m >= 570 && m < 1140 });
    };
    read();
    const id = setInterval(read, 60000);
    return () => clearInterval(id);
  }, []);
  return (
    <dl className="hours">
      <div className={now && !now.sun ? 'today' : undefined}>
        <dt>Monday to Saturday</dt>
        <dd>9.30&nbsp;am–7.00&nbsp;pm</dd>
      </div>
      <div className={now?.sun ? 'today' : undefined}>
        <dt>Sunday</dt>
        <dd>10.30&nbsp;am–5.00&nbsp;pm</dd>
      </div>
      <div className={now && !now.open ? 'status shut' : 'status'}>
        <dt>{now ? (now.open ? 'Open' : 'Closed') : '\u00a0'}</dt>
        <dd>{now ? 'now in Bali' : '\u00a0'}</dd>
      </div>
    </dl>
  );
}
