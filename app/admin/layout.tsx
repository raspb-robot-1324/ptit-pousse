import type { Metadata } from 'next';
import { orderFonts } from '@/lib/fonts';
import '@/styles/order.css';
import '@/styles/look.css';
import '@/styles/admin.css';

export const metadata: Metadata = {
  title: 'Pickup admin · P’tit Pousse',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`order admin-shell ${orderFonts}`}>{children}</div>;
}
