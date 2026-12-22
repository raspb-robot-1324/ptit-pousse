import type { ReactNode } from 'react';
import { OrderFooter, OrderHeader } from '@/components/order/OrderChrome';
import CartDrawer from '@/components/order/CartDrawer';

/** Header, footer and cart around the new site's order pages. */
export default function Frame({ children, fonts }: { children: ReactNode; fonts: string }) {
  return (
    <div className={`order ${fonts}`}>
      <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('pp.home')==='/v3/')document.documentElement.dataset.look='v3'}catch(e){}" }} />
      <OrderHeader />
      <main id="main">{children}</main>
      <OrderFooter />
      <CartDrawer />
    </div>
  );
}
