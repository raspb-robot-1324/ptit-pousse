import type { Metadata } from 'next';
import ErrorPage from '@/components/order/ErrorPage';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } };

export default function NotFound() {
  return <ErrorPage />;
}
