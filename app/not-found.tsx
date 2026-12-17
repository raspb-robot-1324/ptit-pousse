import type { Metadata } from 'next';
import NotFoundBody from '@/components/chrome/NotFoundBody';

export const metadata: Metadata = {
  title: '404',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundBody />;
}
