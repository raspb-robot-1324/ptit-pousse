import type { Metadata } from 'next';
import PolicyPage from '@/components/order/PolicyPage';
import { policies } from '@/lib/content/policies';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata } from '@/lib/seo';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params: { locale } }: Props): Metadata {
  const { title, description } = policies.returns[locale];
  return buildPageMetadata({ title, description, path: '/returns/', locale });
}

export default function Page({ params }: Props) {
  return <PolicyPage name="returns" locale={params.locale} />;
}
