'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import { ArrowIcon } from '@/components/ui/Icons';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { localeHref, stripLocale } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';

/** 404 renders outside [locale], so the language comes from the URL. */
export default function NotFoundBody() {
  const { locale } = stripLocale(usePathname() || '/');
  const t = translator(locale);
  return (
    <LocaleProvider locale={locale}>
      <StatusPage
        locale={locale}
        eyebrow="404"
        code={t('not found', 'introuvable')}
        title={t(
          <>
            This page did not <em>grow here.</em>
          </>,
          <>
            Cette page n’a pas <em>poussé ici.</em>
          </>,
        )}
        body={
          <p>
            {t(
              'The link may be old, or the address mistyped. P’tit Pousse still lives on the home page — pots, guides, and the shop.',
              'Le lien est peut-être ancien, ou l’adresse mal tapée. P’tit Pousse vit toujours sur la page d’accueil — les pots, les guides et la boutique.',
            )}
          </p>
        }
        actions={
          <>
            <Link href={localeHref(locale, '/')} className="btn btn-primary btn-cta">
              {t('Back home', 'Retour à l’accueil')} <ArrowIcon dir="ne" />
            </Link>
            <Link href={localeHref(locale, '/#shop')} className="text-link">
              {t('Shop modules →', 'Voir les modules →')}
            </Link>
            <Link href={localeHref(locale, '/guide/')} className="text-link">
              Guides →
            </Link>
          </>
        }
      />
      <SiteFooter />
    </LocaleProvider>
  );
}
