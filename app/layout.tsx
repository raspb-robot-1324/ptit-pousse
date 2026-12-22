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
import { homeCopy, SITE_NAME, SITE_URL } from '@/lib/seo';

/** Geometric display cut for headlines and brand. */
const display = League_Spartan({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-display',
});

/** Quiet humanist grotesk for reading — not Inter / system UI. */
const sans = Source_Sans_3({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--font-sans',
});

/** Defaults only: every public page sets its own through buildPageMetadata. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: homeCopy.en.title, template: `%s | ${SITE_NAME}` },
  description: homeCopy.en.description,
  applicationName: SITE_NAME,
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.webmanifest',
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
};

export const viewport: Viewport = { themeColor: '#a4e34f', colorScheme: 'light' };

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
