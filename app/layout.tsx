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
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import JsonLd from '@/components/seo/JsonLd';
import GoogleAnalytics from '@/components/seo/GoogleAnalytics';
import {
  GoogleTagManager,
  GoogleTagManagerNoscript,
} from '@/components/seo/GoogleTagManager';
import {
  DEFAULT_DESCRIPTION,
  KEYWORDS,
  OG_IMAGE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — A plant that asks for water`,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [...KEYWORDS],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: '/',
    languages: {
      'en-CA': '/',
      'fr-CA': '/',
    },
  },
  openGraph: {
    title: `${SITE_NAME} — A plant that asks for water`,
    description: DEFAULT_DESCRIPTION,
    type: 'website',
    locale: 'en_CA',
    alternateLocale: ['fr_CA'],
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — A plant that asks for water`,
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  category: 'shopping',
};

export const viewport: Viewport = {
  themeColor: '#f7f7f7',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={sans.variable}>
      <body>
        <GoogleTagManagerNoscript />
        <GoogleTagManager />
        <JsonLd />
        <GoogleAnalytics />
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
            <Analytics />
            <SpeedInsights />
          </StoreProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
