import Image from 'next/image';
import Hours from './Hours';
import { BOOK, MAP, NAV, WA } from '@/lib/data';

const Icon = ({ d }: { d: string }) => (
  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const PIN = 'M12 21.500c4.600-4.800 7-8.500 7-11.700a7 7 0 1 0-14 0c0 3.200 2.400 6.900 7 11.700ZM12 12.300a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200Z';
const CHAT = 'M3.500 20.500l1.300-4.300A8.600 8.600 0 1 1 8.200 19.400ZM8.800 8.200c-.6 3.700 3.400 7.500 7 7l.5-2-2.200-1-1 1c-1.200-.5-2-1.300-2.500-2.500l1-1-1-2.100Z';
const MAIL = 'M3.500 5.500h17v13h-17ZM3.500 6.500l8.500 6.500 8.500-6.500';
const CAL = 'M4 5.500h16v15H4ZM4 10h16M8 3v4M16 3v4';

/* The curve is its own strip between the two colours, so nothing sits on top of anything. */
export default function Footer() {
  return (
    <>
      <svg className="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path className="wave-in" d="M0 26C250 -8 470 14 720 44S1200 92 1440 22V80H0Z" />
        <path className="wave-line" d="M0 26C250 -8 470 14 720 44S1200 92 1440 22" />
      </svg>
      <footer id="visit">
        <div className="ft">
          <div className="ft-brand">
            <Image src="/img/logo.webp" alt="Lumina Aesthetics Clinic" width={300} height={170} loading="lazy" />
            <p className="ft-tag">Medical Aesthetics &amp; Wellness in&nbsp;Bali</p>
            <p>Every plan starts with a consultation, built around your own skin and goals.</p>
          </div>
          <nav className="ft-links" aria-label="Quick links">
            <h3>Quick Links</h3>
            <ul>
              {NAV.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <address className="ft-touch">
            <h3>Get in Touch</h3>
            <p>
              <Icon d={PIN} />
              <span>Jl. Dewi Sri No.88E, Legian, Kecamatan Kuta Selatan, Kabupaten Badung, Bali&nbsp;80361</span>
            </p>
            <a href={WA} target="_blank" rel="noopener">
              <Icon d={CHAT} />
              <span>
                +62&nbsp;812&nbsp;2888&nbsp;8837 <small>WhatsApp, text&nbsp;only</small>
              </span>
            </a>
            <a href="mailto:enquiries@luminaaesthetics.com">
              <Icon d={MAIL} />
              <span>enquiries@luminaaesthetics.com</span>
            </a>
          </address>
          <div className="ft-hours">
            <h3>Clinic Hours</h3>
            <Hours />
          </div>
          <div className="ft-acts">
            <a className="btn btn-gold" href={`${BOOK}/services`} target="_blank" rel="noopener">
              <Icon d={CAL} />
              Book Your Treatment
            </a>
            <a className="btn btn-pale" href={MAP} target="_blank" rel="noopener">
              <Icon d={PIN} />
              Get Directions
            </a>
          </div>
        </div>
        <div className="ft-end">
          <p>© 2026 Lumina Aesthetics Clinic</p>
          <a href="#home">Back to Top</a>
        </div>
      </footer>
    </>
  );
}
