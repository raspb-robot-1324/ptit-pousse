import type { Metadata } from 'next';
import { Anybody, Instrument_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';
import Frame from '@/components/order/Frame';
import { StoreProvider } from '@/components/store/StoreProvider';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { isLocale } from '@/lib/i18n/paths';
import '@/styles/order.css';
import '@/styles/pages.css';
import '@/styles/v3.css';

/* The new site's order pages. The rest of it is static and lives in ../website-v2. */
const anybody = Anybody({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-anybody' });
const instrument = Instrument_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-instrument' });

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: { canonical: null, languages: {} },
};

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fr' }];
}

export default function V2Layout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();

  return (
    <LocaleProvider locale={params.locale}>
      <StoreProvider>
        <Frame fonts={`${anybody.variable} ${instrument.variable}`}>{children}</Frame>
      </StoreProvider>
    </LocaleProvider>
  );
}
