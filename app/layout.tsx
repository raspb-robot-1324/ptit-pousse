import type { Metadata, Viewport } from 'next';
import { League_Spartan, Source_Sans_3 } from 'next/font/google';
import '../styles/globals.css';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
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

/** Geometric display cut for headlines and brand. */
const display = League_Spartan({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
});

/** Quiet humanist grotesk for reading — not Inter / system UI. */
const sans = Source_Sans_3({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – Pots modulaires à Montréal`,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [...KEYWORDS],
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  icons: {
    icon: [{ url: '/images/ptit-pousse-logo.png', type: 'image/png' }],
    apple: [{ url: '/images/ptit-pousse-logo.png', type: 'image/png' }],
  },
  alternates: {
    canonical: '/',
    languages: {
      'en-CA': '/',
      'fr-CA': '/fr/',
      'x-default': '/',
    },
  },
  openGraph: {
    title: `${SITE_NAME} – Pots modulaires à Montréal`,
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
    title: `${SITE_NAME} – Pots modulaires à Montréal`,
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
    <html lang="en-CA" className={`${display.variable} ${sans.variable}`}>
      <body>
        <GoogleTagManagerNoscript />
        <GoogleTagManager />
        <GoogleAnalytics />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-black focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
