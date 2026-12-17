import type { Metadata } from 'next';

/** The page is a client component, so its title lives here. */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return { title: params.locale === 'fr' ? 'Ramassage à Montréal' : 'Montréal pickup' };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
