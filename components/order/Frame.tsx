import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n/ui';
import { LOCALE_HTML } from '@/lib/i18n/ui';
import { orderFonts } from '@/lib/fonts';
import '@/styles/order.css';
import '@/styles/pages.css';
import '@/styles/look.css';
import { OrderFooter, OrderHeader } from '@/components/order/OrderChrome';
import CartDrawer from '@/components/order/CartDrawer';

/** Header, footer and cart around every page except the home page, which is content/home.html. */
export default function Frame({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <div className={`order ${orderFonts}`} lang={LOCALE_HTML[locale]}>
      <OrderHeader />
      <main id="main">{children}</main>
      <OrderFooter />
      <CartDrawer />
    </div>
  );
}
