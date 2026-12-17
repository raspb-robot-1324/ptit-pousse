import type { ReactNode } from 'react';
import Link from 'next/link';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';

/**
 * Shared shell for 404 / runtime error / checkout status screens.
 * Keeps the same black-on-white grammar as the storefront.
 */
export default function StatusPage({
  eyebrow,
  title,
  body,
  actions,
  code,
  locale = 'en',
}: {
  eyebrow: string;
  title: ReactNode;
  body: ReactNode;
  actions?: ReactNode;
  code?: string;
  locale?: Locale;
}) {
  return (
    <section className="status-page" aria-labelledby="status-title">
      <div className="wrap status-inner">
        <div className="status-top">
          <p className="eyebrow">{eyebrow}</p>
          {code && <p className="status-code meta" aria-hidden="true">{code}</p>}
        </div>
        <h1 id="status-title" className="d2 status-title">
          {title}
        </h1>
        <div className="lede status-body">{body}</div>
        {actions && <div className="status-actions">{actions}</div>}
        <p className="status-brand meta">
          <Link href={localePath(locale, '/')}>P’tit Pousse</Link>
          <span aria-hidden="true"> · </span>
          Montréal
        </p>
      </div>
    </section>
  );
}
