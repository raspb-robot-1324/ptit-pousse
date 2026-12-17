import type { Metadata } from 'next';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import ProductStage from '@/components/content/ProductStage';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { ArrowIcon } from '@/components/ui/Icons';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata, organizationLd, SITE_URL } from '@/lib/seo';
import { isLocale, localeHref, localePath } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';

const ABOUT_DESCRIPTION =
  "P'tit Pousse (P'tit, not Petit) is an eco-friendly modular planter from Montréal — a quiet companion that asks for water.";

const ABOUT_DESCRIPTION_FR =
  "P'tit Pousse (P'tit, pas Petit) est un pot modulaire éco-responsable de Montréal — un compagnon discret qui demande de l’eau.";

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title: locale === 'fr' ? "À propos de P'tit Pousse" : "About P'tit Pousse",
    description: locale === 'fr' ? ABOUT_DESCRIPTION_FR : ABOUT_DESCRIPTION,
    path: '/about/',
    locale,
    image: {
      url: siteConfig.images.macro,
      alt:
        locale === 'fr'
          ? "Détail rapproché du pot modulaire P'tit Pousse"
          : "Close detail of P'tit Pousse modular planter",
    },
  });
}

export default function AboutPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: t("About P'tit Pousse", "À propos de P'tit Pousse"),
    url: `${SITE_URL}${localePath(locale, '/about/')}`,
    description: t(ABOUT_DESCRIPTION, ABOUT_DESCRIPTION_FR),
    mainEntity: organizationLd(locale),
  };

  return (
    <>
      <PageJsonLd data={jsonLd} />
      <article className="content-page">
        <ContentHeader
          eyebrow={t('About · Montréal', 'À propos · Montréal')}
          title="P'tit Pousse."
          lede={t(
            "An eco-friendly modular planter that asks for water — spelled P'tit, not Petit. Designed in Montréal.",
            "Un pot modulaire éco-responsable qui demande de l’eau — on écrit P'tit, pas Petit. Conçu à Montréal.",
          )}
          crumbs={[
            { href: localePath(locale, '/'), label: t('Home', 'Accueil') },
            { label: t('About', 'À propos') },
          ]}
        />

        <div className="wrap content-grid">
          <div className="content-body">
            {locale === 'fr' ? (
              <>
                <p>
                  <strong>P’tit Pousse</strong> est né d’une plante de bureau et d’une personne qui l’a oubliée un mardi. Pas
                  un problème de données — un problème de compagnie. Nous voulions un objet éco-responsable qui vous tient
                  compagnie au lieu de demander plus d’attention.
                </p>
                <p>
                  Chaque pod garde son eau dans une base à visser ; une mèche en coton nourrit la plante. Les pods
                  s’assemblent côte à côte sur des connecteurs latéraux. La batterie USB-C du Screen, optionnel, reste au sec
                  derrière la paroi avant.
                </p>

                <h2>Le nom : P’tit, pas Petit</h2>
                <p>
                  La marque s’écrit <strong>P’tit Pousse</strong> — avec une apostrophe après le P — et le domaine est{' '}
                  <strong>ptit-pousse.com</strong>. Les moteurs de recherche suggèrent souvent « Petit Pousse », une
                  orthographe plus courante et déjà utilisée par d’autres entreprises. Ce n’est pas nous.
                </p>
                <p>
                  Si vous cherchez le pot modulaire éco-responsable de Montréal avec un écran compagnon optionnel, c’est bien{' '}
                  <strong>P’tit Pousse</strong> / <strong>ptit pousse</strong>, sur{' '}
                  <a href={`${SITE_URL}/fr/`}>{SITE_URL.replace('https://', '')}</a>.
                </p>

                <h2>Fait à Montréal</h2>
                <p>
                  Chaque module est en PLA éco-responsable, fait à Montréal, Québec. Le pot modulaire réunit le réservoir à
                  visser, les trous pour la mèche et les connecteurs horizontaux. Une pièce de rechange fabriquée l’an
                  prochain devrait encore s’accoupler à un pot fabriqué aujourd’hui — les connecteurs sont le langage commun.
                </p>

                <h2>Stripe Climate</h2>
                <p>
                  L’éco-responsabilité commence par l’objet — des pods en PLA faits pour durer sur un rebord — et continue
                  au-delà du bureau. Nous sommes membre de{' '}
                  <a href={siteConfig.links.climate} target="_blank" rel="noreferrer">
                    Stripe Climate
                  </a>{' '}
                  : 1 % de nos revenus va à l’élimination permanente du carbone, pour que chaque achat aide les technologies de
                  nouvelle génération à croître. C’est notre engagement écologique, affiché publiquement.
                </p>

                <h2>Ce que nous n’inventerons pas</h2>
                <p>
                  Les photos d’ambiance de ce site sont des mises en scène provisoires, en attendant la séance photo du
                  produit final. Nous ne publions ni faux avis ni affirmations non vérifiées sur la batterie. Quand de vraies
                  photos et de vrais avis de clients existeront, ils paraîtront ici, clairement identifiés.
                </p>

                <h2>Nous écrire</h2>
                <p>
                  Des questions sur les modules, la liste d’attente du Screen ou le ramassage à Montréal :{' '}
                  <a href={`mailto:${siteConfig.links.email}`}>{siteConfig.links.email}</a>
                  . Suivez le projet sur{' '}
                  <a href={siteConfig.links.instagram} target="_blank" rel="noreferrer">
                    Instagram
                  </a>{' '}
                  et{' '}
                  <a href={siteConfig.links.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                  .
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>P&apos;tit Pousse</strong> began with a desk plant and a person who forgot it on a Tuesday. Not a
                  data problem — a company problem. We wanted an eco-friendly object that keeps you company instead of
                  asking for more attention.
                </p>
                <p>
                  Each pod keeps its own water in a screw-on base; a cotton wick feeds the plant. Pods dock side by side on
                  side connectors. The optional Screen’s USB-C battery stays dry behind the front wall.
                </p>

                <h2>The name: P&apos;tit, not Petit</h2>
                <p>
                  The brand is written <strong>P&apos;tit Pousse</strong> — apostrophe after the P — and the domain is{' '}
                  <strong>ptit-pousse.com</strong>. Search engines often suggest “Petit Pousse” because that spelling is
                  more common French and already used by other businesses. Those are not us.
                </p>
                <p>
                  If you are looking for the Montréal eco-friendly modular planter with an optional companion screen, you
                  want <strong>P&apos;tit Pousse</strong> / <strong>ptit pousse</strong> at{' '}
                  <a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a>.
                </p>

                <h2>Made in Montréal</h2>
                <p>
                  Every module is eco-friendly PLA, made in Montréal, Québec. The modular planter carries the screw-on reservoir,
                  wick holes, and horizontal connectors. A spare made next year should still dock beside a pot made today —
                  the connectors are the shared language.
                </p>

                <h2>Stripe Climate</h2>
                <p>
                  Eco-friendly starts with the object — PLA pods meant to last on a sill — and continues past the desk. We are a{' '}
                  <a href={siteConfig.links.climate} target="_blank" rel="noreferrer">
                    Stripe Climate
                  </a>{' '}
                  member: 1% of our revenue goes to permanent carbon removal, so every purchase helps next-generation removal
                  technologies scale. That is the ecological point, backed in public.
                </p>

                <h2>What we will not invent</h2>
                <p>
                  Lifestyle photographs on this site are art-directed stand-ins until the final product shoot. We do not
                  publish fake reviews or unverified battery claims. When real customer photos and reviews exist, they will
                  appear here with honest labels.
                </p>

                <h2>Talk to us</h2>
                <p>
                  Questions about modules, the Screen waitlist, or Montréal pickup:{' '}
                  <a href={`mailto:${siteConfig.links.email}`}>{siteConfig.links.email}</a>
                  . Follow the build on{' '}
                  <a href={siteConfig.links.instagram} target="_blank" rel="noreferrer">
                    Instagram
                  </a>{' '}
                  and{' '}
                  <a href={siteConfig.links.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                  .
                </p>
              </>
            )}

            <p className="content-cta-row">
              <Link href={localeHref(locale, '/#shop')} className="btn btn-primary btn-cta">
                {t('Buy a module', 'Acheter un module')} <ArrowIcon dir="ne" />
              </Link>
              <Link href={localePath(locale, "/guide/")} className="text-link">
                {t('Read the guides →', 'Lire les guides →')}
              </Link>
            </p>
          </div>

          <aside className="content-aside">
            <figure className="content-figure">
              <ProductStage
                variant="A"
                label={t('P’tit Pousse modular planter with a living plant', 'Pot modulaire P’tit Pousse avec une plante vivante')}
                className="content-figure-thumb"
              />
              <figcaption className="meta">
                {t('Eco-friendly · horizontal pods · modular planter', 'Éco-responsable · pods horizontaux · pot modulaire')}
              </figcaption>
            </figure>
            <ul className="content-facts">
              <li>
                <span>{t('Origin', 'Origine')}</span>
                <b>Montréal, QC</b>
              </li>
              <li>
                <span>{t('Material', 'Matière')}</span>
                <b>PLA</b>
              </li>
              <li>
                <span>{t('Layout', 'Disposition')}</span>
                <b>{t('Horizontal pods', 'Pods horizontaux')}</b>
              </li>
              <li>
                <span>{t('App', 'Application')}</span>
                <b>{t('None', 'Aucune')}</b>
              </li>
            </ul>
          </aside>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
