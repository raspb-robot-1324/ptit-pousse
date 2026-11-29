import type { Metadata } from 'next';
import Link from 'next/link';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';

export const metadata: Metadata = {
  title: 'Checkout cancelled',
  robots: { index: false, follow: false },
};

export default function CheckoutCancelPage() {
  return (
    <>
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
            You left Stripe before paying. Nothing was taken. Open the cart again when you are ready — modules and
            shipping choice are kept in this browser.
          </p>
        }
        actions={
          <>
            <Link href="/#shop" className="btn btn-primary btn-cta">
              Back to the shop <span className="arrow" aria-hidden="true">↗</span>
            </Link>
            <Link href="/shop/core/" className="text-link">
              Core →
            </Link>
            <Link href="/shop/screen/" className="text-link">
              Screen →
            </Link>
          </>
        }
      />
      <SiteFooter />
    </>
  );
}
