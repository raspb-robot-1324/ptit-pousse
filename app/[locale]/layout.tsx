import { notFound } from 'next/navigation';
import Frame from '@/components/order/Frame';
import { StoreProvider } from '@/components/store/StoreProvider';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { isLocale } from '@/lib/i18n/paths';

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fr' }];
}

export default function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return (
    <LocaleProvider locale={params.locale}>
      <StoreProvider>
        <Frame locale={params.locale}>{children}</Frame>
      </StoreProvider>
    </LocaleProvider>
  );
}
