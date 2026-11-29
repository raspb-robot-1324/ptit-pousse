import { notFound } from 'next/navigation';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { isLocale } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';
import { StoreProvider } from '@/components/store/StoreProvider';
import Header from '@/components/chrome/Header';
import Motion from '@/components/chrome/Motion';
import BottomBar from '@/components/chrome/BottomBar';
import BuyDock from '@/components/chrome/BuyDock';
import CartDrawer from '@/components/store/CartDrawer';
import DeferredStage from '@/components/three/DeferredStage';

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fr' }];
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;

  return (
    <LocaleProvider locale={locale}>
      <StoreProvider>
        <Header />
        <main id="main">{children}</main>
        <DeferredStage />
        <BottomBar />
        <BuyDock />
        <CartDrawer />
        <Motion />
      </StoreProvider>
    </LocaleProvider>
  );
}
