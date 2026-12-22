import type { Metadata } from 'next';
import OrderPage from '@/components/order/OrderPage';
import { OpenCart, ShopLink } from '@/components/order/OrderChrome';
import ReopenCart from '@/components/store/ReopenCart';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return {
    title: params.locale === 'fr' ? 'Paiement annulé' : 'Checkout cancelled',
    robots: { index: false, follow: false },
  };
}

export default function CheckoutCancelPage({ params }: { params: { locale: string } }) {
  const fr = params.locale === 'fr';

  return (
    <>
      <ReopenCart />
      <OrderPage ground="sun" pot="core" title={fr ? ['Votre panier', 'vous attend'] : ['Your cart', 'is still here']}>
        <p>
          {fr
            ? 'Vous avez quitté le paiement avant la fin, donc rien n’a été facturé. Vos pots et votre choix de livraison sont conservés dans ce navigateur.'
            : 'You left before paying, so nothing was charged. Your pots and delivery choice are saved in this browser.'}
        </p>
        <div className="o-actions">
          <OpenCart>{fr ? 'Ouvrir le panier' : 'Open cart'}</OpenCart>
          <ShopLink className="o-link">{fr ? 'Retour à la boutique' : 'Back to the shop'}</ShopLink>
        </div>
      </OrderPage>
    </>
  );
}
