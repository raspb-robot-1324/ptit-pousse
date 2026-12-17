'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import StatusPage from '@/components/chrome/StatusPage';
import { ArrowIcon } from '@/components/ui/Icons';
import { localeHref, stripLocale } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = stripLocale(usePathname() || '/');
  const t = translator(locale);

  useEffect(() => {
    console.error('[app-error]', error);
  }, [error]);

  return (
    <StatusPage
      locale={locale}
      eyebrow={t('Something went wrong', 'Un problème est survenu')}
      code={error.digest ? `ref ${error.digest.slice(0, 8)}` : t('error', 'erreur')}
      title={t(
        <>
          The page stumbled. <em>Try again.</em>
        </>,
        <>
          La page a trébuché. <em>Réessayez.</em>
        </>,
      )}
      body={
        <p>
          {t(
            'A temporary fault stopped this view. Your cart is saved in this browser. Retry, or go back to the shop — nothing is lost on our end from a display error alone.',
            'Une erreur temporaire a interrompu l’affichage. Votre panier est enregistré dans ce navigateur. Réessayez, ou retournez à la boutique — une simple erreur d’affichage ne fait rien perdre de notre côté.',
          )}
        </p>
      }
      actions={
        <>
          <button type="button" className="btn btn-primary btn-cta" onClick={reset}>
            {t('Try again', 'Réessayer')} <ArrowIcon dir="ne" />
          </button>
          <Link href={localeHref(locale, '/')} className="text-link">
            {t('Home →', 'Accueil →')}
          </Link>
          <Link href={localeHref(locale, '/#shop')} className="text-link">
            {t('Shop →', 'Boutique →')}
          </Link>
        </>
      }
    />
  );
}
