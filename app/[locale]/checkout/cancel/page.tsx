import type { Metadata } from 'next';
import Link from 'next/link';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import ReopenCart from '@/components/store/ReopenCart';
import { ArrowIcon } from '@/components/ui/Icons';
import { isLocale, localePath } from '@/lib/i18n/paths';

export const metadata: Metadata = {
  title: 'Checkout cancelled',
  robots: { index: false, follow: false },
};

export default function CheckoutCancelPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const home = localePath(locale, '/');

  return (
    <>
      <ReopenCart />
      <StatusPage
        eyebrow="Checkout"
        code="cancelled"
        title={
          <>
            No charge. Your cart is <em>still here.</em>
          </>
        }
        body={
          <p>
            You left Stripe before paying. Nothing was taken. Your modules and shipping choice are kept in this
            browser — the cart is open so you can try again.
          </p>
        }
        actions={
          <>
            <Link href={`${home}#shop`} className="btn btn-primary btn-cta">
              Back to the shop <ArrowIcon dir="ne" />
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
