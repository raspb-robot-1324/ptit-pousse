'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Frame from '@/components/order/Frame';
import OrderPage from '@/components/order/OrderPage';
import { ShopLink } from '@/components/order/OrderChrome';
import { StoreProvider } from '@/components/store/StoreProvider';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { localePath, stripLocale } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';

/** Page not found, or with `reset`, a page that broke. The language comes from the address, known only in the browser. */
export default function ErrorPage({ reset }: { reset?: () => void }) {
  const pathname = usePathname() || '/';
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(stripLocale(pathname).locale), [pathname]);
  const fr = locale === 'fr';
  return (
    <LocaleProvider locale={locale}>
      <StoreProvider>
        <Frame locale={locale}>
          {reset ? (
            <OrderPage ground="cream" pot="core" title={fr ? ['Cette page', 'a flanché'] : ['This page', 'broke']}>
              <p>{fr ? 'Votre panier est conservé dans ce navigateur. Réessayez, ou retournez à la boutique.' : 'Your cart is saved in this browser. Try again, or go back to the shop.'}</p>
              <div className="o-actions"><button type="button" className="o-btn o-dark" onClick={reset}>{fr ? 'Réessayer' : 'Try again'}</button><ShopLink className="o-link">{fr ? 'Retour à la boutique' : 'Back to the shop'}</ShopLink></div>
            </OrderPage>
          ) : (
            <OrderPage ground="lime" pot="lush" title={fr ? ['Rien ne', 'pousse ici'] : ['Nothing', 'grows here']}>
              <p>{fr ? 'Cette page n’existe pas. Le lien est peut-être vieux, ou l’adresse mal écrite.' : 'This page does not exist. The link may be old, or the address mistyped.'}</p>
              <div className="o-actions"><ShopLink className="o-btn o-dark">{fr ? 'Voir les pots' : 'See the pots'}</ShopLink><a className="o-link" href={localePath(locale, '/guide/')}>{fr ? 'Lire les guides' : 'Read the guides'}</a></div>
            </OrderPage>
          )}
        </Frame>
      </StoreProvider>
    </LocaleProvider>
  );
}
