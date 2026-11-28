import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '../styles/globals.css';
import { StoreProvider } from '@/components/store/StoreProvider';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import Header from '@/components/chrome/Header';
import Motion from '@/components/chrome/Motion';
import BottomBar from '@/components/chrome/BottomBar';
import BuyDock from '@/components/chrome/BuyDock';
import CartDrawer from '@/components/store/CartDrawer';
import Stage from '@/components/three/Stage';

/**
 * DIRECTION CONTRACT — P'tit Pousse, sofi grammar
 *
 * THESIS      A small object, shown at the size of a poster. The page is a
 *             printed page; the pot is the only illustration.
 * OWN-WORLD   One grotesk. Black on white. A single dark room for the rail
 *             and a single dark room for the face. No gradients, no grain,
 *             no washes, no accent colour. Hairlines at full opacity.
 * STORY       Hero → why it exists → two modules → the joint, pinned and
 *             pulled apart → the details → the face → rooms → consequences
 *             → buy → ask → close. Every room is one idea.
 * FIRST VIEW  Split hero: headline left at display scale, the pot alone on
 *             the right, one pill button, a fixed bottom bar carrying the
 *             live scroll position.
 * FORM        Pinned full-viewport stages, scroll-driven camera and explode,
 *             per-word masked headline reveals, one motion idea per room.
 * FINISH      Themed selection, focus, cart, empty state. Reduced motion
 *             stills every scroll-driven scene. No invented specifications.
 */

/** One variable sans for the whole site: display, reading and controls. */
const sans = localFont({
  src: [{ path: './fonts/archivo-var-latin.woff2', weight: '300 700', style: 'normal' }],
  display: 'swap',
  variable: '--font-sans',
});

const description =
  'P’tit Pousse is a modular 3D-printed planter made in Montréal. One sliding dovetail rail lets Core and Screen dock and come apart. A small round screen keeps a quiet companion. No app, no sensor, no water near the electronics.';

export const metadata: Metadata = {
  metadataBase: new URL('https://ptitpousse.example'),
  title: {
    default: 'P’tit Pousse — A plant that asks for water',
    template: '%s — P’tit Pousse',
  },
  description,
  keywords: [
    'modular planter',
    '3D printed planter',
    'designer plant pot',
    'desk planter',
    'sliding dovetail',
    'Montréal design',
  ],
  authors: [{ name: 'P’tit Pousse' }],
  openGraph: {
    title: 'P’tit Pousse — A plant that asks for water',
    description,
    type: 'website',
    locale: 'en_CA',
    siteName: 'P’tit Pousse',
  },
  twitter: { card: 'summary_large_image', title: 'P’tit Pousse', description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#f7f7f7',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={sans.variable}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-black focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <LocaleProvider>
          <StoreProvider>
            <Header />
            <main id="main">{children}</main>
            <Stage />
            <BottomBar />
            <BuyDock />
            <CartDrawer />
            <Motion />
          </StoreProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
