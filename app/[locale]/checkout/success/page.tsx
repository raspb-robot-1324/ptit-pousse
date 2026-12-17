import type { Metadata } from 'next';
import Link from 'next/link';
import ClearCart from '@/components/store/ClearCart';
import StatusPage from '@/components/chrome/StatusPage';
import SiteFooter from '@/components/chrome/SiteFooter';
import { ArrowIcon } from '@/components/ui/Icons';
import { getStripe } from '@/lib/stripe';
import { isLocale, localeHref, localePath } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';
import { getTorontoParts } from '@/lib/pickup/hours';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return {
    title: params.locale === 'fr' ? 'Commande reçue' : 'Order received',
    robots: { index: false, follow: false },
  };
}

async function loadSession(id: string | undefined) {
  if (!id || !id.startsWith('cs_')) return null;
  try {
    return await getStripe().checkout.sessions.retrieve(id);
  } catch {
    return null;
  }
}

function formatPickup(iso: string) {
  const d = new Date(iso);
  const p = getTorontoParts(d);
  return `${p.dateStr} · ${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')} (Montréal)`;
}

export default async function CheckoutSuccess({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { session_id?: string };
}) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const session = await loadSession(searchParams.session_id);
  const confirmed = session?.status === 'complete';
  const meta = session?.metadata ?? {};
  const isPickup = meta.shipping === 'mtl' && Boolean(meta.pickupAt);
  const hasWaitlist = meta.wl === '1';

  return (
    <>
      {confirmed ? (
        <StatusPage
          locale={locale}
          eyebrow={t('Order received', 'Commande reçue')}
          code={t('paid', 'payé')}
          title={t(
            <>
              Thank you. Your pot is <em>on the list.</em>
            </>,
            <>
              Merci. Votre pot est <em>sur la liste.</em>
            </>,
          )}
          body={
            <>
              <ClearCart />
              <p>
                {session.customer_details?.email ? (
                  <>
                    {t('Confirmation for', 'Confirmation envoyée à')} <strong>{session.customer_details.email}</strong>.{' '}
                  </>
                ) : null}
                {isPickup ? (
                  <>
                    {t('Montréal pickup reserved for', 'Ramassage à Montréal réservé pour le')}{' '}
                    <strong>{formatPickup(meta.pickupAt!)}</strong>.{' '}
                    {t('We will write to confirm.', 'Nous vous écrirons pour confirmer.')}
                  </>
                ) : (
                  <>
                    {t(
                      'Every module is made in Montréal, so we will write again when yours ships.',
                      'Chaque module est fait à Montréal ; nous vous écrirons de nouveau quand le vôtre partira.',
                    )}
                  </>
                )}
              </p>
              {hasWaitlist && (
                <p>
                  {t(
                    <>
                      Your Screen is on the <strong>waitlist</strong> — we will write at launch (not charged today).
                    </>,
                    <>
                      Votre Screen est sur la <strong>liste d’attente</strong> — nous vous écrirons au lancement (rien
                      n’est facturé aujourd’hui).
                    </>,
                  )}
                </p>
              )}
              {session.amount_total != null && (
                <p className="meta" style={{ marginTop: '1rem', opacity: 0.6 }}>
                  {t('Total paid ·', 'Total payé ·')}{' '}
                  <span className="num">
                    {new Intl.NumberFormat(t('en-CA', 'fr-CA'), {
                      style: 'currency',
                      currency: session.currency?.toUpperCase() ?? 'CAD',
                    }).format(session.amount_total / 100)}
                  </span>
                </p>
              )}
            </>
          }
          actions={
            <>
              <Link href={localePath(locale, '/')} className="btn btn-primary btn-cta">
                {t('Back home', 'Retour à l’accueil')} <ArrowIcon dir="ne" />
              </Link>
              <Link href={localePath(locale, '/guide/')} className="text-link">
                {t('Read a guide →', 'Lire un guide →')}
              </Link>
            </>
          }
        />
      ) : (
        <StatusPage
          locale={locale}
          eyebrow={t('Checkout', 'Paiement')}
          code={t('missing', 'introuvable')}
          title={t(
            <>
              We could not find that <em>order.</em>
            </>,
            <>
              Nous n’avons pas trouvé cette <em>commande.</em>
            </>,
          )}
          body={
            <p>
              {t(
                'If you were charged, your receipt email is the confirmation. Otherwise your cart is still saved in this browser — open it from the header and try again.',
                'Si vous avez été facturé, le reçu envoyé par courriel sert de confirmation. Sinon, votre panier est toujours enregistré dans ce navigateur — ouvrez-le en haut de la page et réessayez.',
              )}
            </p>
          }
          actions={
            <>
              <Link href={localeHref(locale, '/#shop')} className="btn btn-primary btn-cta">
                {t('Back to the shop', 'Retour à la boutique')} <ArrowIcon dir="ne" />
              </Link>
              <Link href={localePath(locale, '/')} className="text-link">
                {t('Home →', 'Accueil →')}
              </Link>
            </>
          }
        />
      )}
      <SiteFooter />
    </>
  );
}
