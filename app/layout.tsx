import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { IntroStart } from '@/components/Intro';
import './globals.css';

const montserrat = localFont({
  src: [
    { path: './fonts/Montserrat-Light.woff2', weight: '300' },
    { path: './fonts/Montserrat-Medium.woff2', weight: '500' },
  ],
  variable: '--display',
  display: 'swap',
});
const raleway = localFont({
  src: [
    { path: './fonts/Raleway-Regular.woff2', weight: '400' },
    { path: './fonts/Raleway-SemiBold.woff2', weight: '600' },
  ],
  variable: '--text',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3311'),
  title: 'Aesthetics Clinic Bali: Botox, Fillers, Skin Boosters | Lumina Aesthetics',
  description: 'Botox, dermal fillers, skin boosters, HIFU, laser and wellness in Legian, Bali. Book a consultation with Lumina Aesthetics Clinic Bali.',
  icons: { icon: '/img/icon.png' },
  openGraph: { title: 'Lumina Aesthetics Clinic Bali', description: 'Medical aesthetics and wellness in Legian, Bali.', images: ['/img/hero.webp'], type: 'website' },
};
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${raleway.variable}`} suppressHydrationWarning>
      <head>
        <IntroStart />
      </head>
      <body>{children}</body>
    </html>
  );
}
