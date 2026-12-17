import Image from 'next/image';
import Film from '@/components/Film';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import HeroLight from '@/components/HeroLight';
import Intro from '@/components/Intro';
import Motion from '@/components/Motion';
import SkinDepth from '@/components/SkinDepth';
import Stories from '@/components/Stories';
import Treatments from '@/components/Treatments';
import { BOOK, wa } from '@/lib/data';

const clinic = {
  '@context': 'https://schema.org',
  '@type': 'MedicalClinic',
  name: 'Lumina Aesthetics Clinic',
  url: 'https://luminaaesthetics.com/en/',
  email: 'enquiries@luminaaesthetics.com',
  telephone: '+6281228888837',
  address: { '@type': 'PostalAddress', streetAddress: 'Jl. Dewi Sri No.88E, Legian', addressLocality: 'Badung', addressRegion: 'Bali', postalCode: '80361', addressCountry: 'ID' },
  openingHours: ['Mo-Sa 09:30-19:00', 'Su 10:30-17:00'],
};

export default function Page() {
  return (
    <>
      <a className="skip" href="#clinic">Skip to content</a>
      <Header />
      <main>
        <section id="home" aria-labelledby="h1">
          <div className="hero-art">
            <Image src="/img/hero.webp" alt="Woman with luminous skin touching her neck, eyes lowered" width={2000} height={1328} priority fetchPriority="high" sizes="(max-width: 900px) 100vw, 84vw" />
            <HeroLight />
          </div>
          <div className="hero-copy">
            <h1 id="h1">Medical Aesthetics &amp; Wellness in&nbsp;Bali</h1>
            <p>Botox, fillers, skin boosters, face and body treatments, all in one place.</p>
            <div className="acts">
              <a className="btn btn-dark" href={BOOK} target="_blank" rel="noopener">Reservations</a>
              <a className="btn btn-line" href="#treatments">See Treatments</a>
            </div>
          </div>
        </section>

        <section id="clinic" aria-labelledby="cl-h">
          <div className="cl-head">
            <h2 id="cl-h" data-lines>
              <span className="ln"><span>Lumina Aesthetics </span></span>
              <span className="ln"><span>Clinic Bali</span></span>
            </h2>
            <p className="big">Beauty, health, wellness and medical expertise come together to illuminate you from within.</p>
          </div>
          <Film />
          <div className="wk-a">
            <Image src="/img/c-lounge.webp" alt="The clinic lounge, with a sofa, stools and a stone wall" width={1274} height={800} loading="lazy" sizes="(max-width: 900px) 60vw, 38vw" />
          </div>
          <div className="wk-b">
            <Image src="/img/c-corridor.webp" alt="The wood-lined corridor leading to the treatment rooms" width={910} height={1080} loading="lazy" sizes="(max-width: 900px) 34vw, 21vw" />
          </div>
          <div className="cl-more">
            <p>Three floors in Legian, with laser rooms, clinical rooms, massage rooms, a sauna, steam rooms and a zen room. We plan a combination of treatments with you, and answer every question before anything begins.</p>
            <a className="btn btn-line" href={wa("Hi Lumina, I'd like to arrange a consultation.")} target="_blank" rel="noopener">Arrange a Consultation</a>
          </div>
        </section>

        <SkinDepth />
        <Treatments />

        <section id="stories" aria-label="Testimonials">
          <Stories />
          <Footer />
        </section>
      </main>
      <Intro />
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clinic) }} />
    </>
  );
}
