import type { Metadata } from 'next';
import Link from 'next/link';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import { ArrowIcon } from '@/components/ui/Icons';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <LocaleProvider locale="en">
      <StatusPage
        eyebrow="404"
        code="not found"
        title={
          <>
            This page did not <em>grow here.</em>
          </>
        }
        body={
          <p>
            The link may be old, or the address mistyped. P’tit Pousse still lives on the home page — pots, guides, and
            the shop.
          </p>
        }
        actions={
          <>
            <Link href="/" className="btn btn-primary btn-cta">
              Back home <ArrowIcon dir="ne" />
            </Link>
            <Link href="/#shop" className="text-link">
              Shop modules →
            </Link>
            <Link href="/guide/" className="text-link">
              Guides →
            </Link>
          </>
        }
      />
      <SiteFooter />
    </LocaleProvider>
  );
}
