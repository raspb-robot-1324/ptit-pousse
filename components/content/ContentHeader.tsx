'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n/LocaleProvider';

interface Crumb {
  href?: string;
  label: string;
}

export default function ContentHeader({
  eyebrow,
  title,
  lede,
  crumbs,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  crumbs: Crumb[];
}) {
  const t = useT();
  return (
    <header className="content-hero wrap">
      <nav className="content-crumbs meta" aria-label={t('Breadcrumb', 'Fil d’Ariane')}>
        {crumbs.map((c, i) => (
          <span key={`${c.label}-${i}`}>
            {i > 0 && <span className="content-crumb-sep" aria-hidden="true"> / </span>}
            {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </span>
        ))}
      </nav>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="d2 content-title">{title}</h1>
      {lede && <p className="lede content-lede">{lede}</p>}
    </header>
  );
}
