import type { Metadata } from 'next';
import Link from 'next/link';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import ReopenCart from '@/components/store/ReopenCart';
import { ArrowIcon } from '@/components/ui/Icons';
import { isLocale, localePath } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return {
    title: params.locale === 'fr' ? 'Paiement annulé' : 'Checkout cancelled',
    robots: { index: false, follow: false },
  };
}

export default function CheckoutCancelPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const home = localePath(locale, '/');

  return (
    <>
      <ReopenCart />
      <StatusPage
        locale={locale}
        eyebrow={t('Checkout', 'Paiement')}
        code={t('cancelled', 'annulé')}
        title={t(
          <>
            No charge. Your cart is <em>still here.</em>
          </>,
          <>
            Rien n’a été facturé. Votre panier est <em>toujours là.</em>
          </>,
        )}
        body={
          <p>
            {t(
              'You left Stripe before paying. Nothing was taken. Your modules and shipping choice are kept in this browser — the cart is open so you can try again.',
              'Vous avez quitté Stripe avant de payer. Aucun montant n’a été prélevé. Vos modules et votre choix de livraison sont gardés dans ce navigateur — le panier est ouvert pour réessayer.',
            )}
          </p>
        }
        actions={
          <>
            <Link href={`${home}#shop`} className="btn btn-primary btn-cta">
              {t('Back to the shop', 'Retour à la boutique')} <ArrowIcon dir="ne" />
            </Link>
            <Link href={localePath(locale, '/shop/core/')} className="text-link">
              Core →
            </Link>
            <Link href={localePath(locale, '/shop/screen/')} className="text-link">
              Screen →
            </Link>
          </>
        }
      />
      <SiteFooter />
    </>
  );
}
