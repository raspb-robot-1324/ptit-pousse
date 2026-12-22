import type { Locale } from '@/lib/i18n/ui';

/** The returns and privacy pages. If the site starts or stops collecting something, change the privacy text with it. */
export interface Policy {
  title: string;
  /** Headline, one entry per line. */
  lines: string[];
  description: string;
  /** Who to write to, when it is not the usual team address. */
  contact?: { role: string; name: string; email: string };
  sections: { heading: string; paragraphs?: string[]; list?: string[] }[];
}
export type PolicyName = 'returns' | 'privacy';
export const POLICY_UPDATED: Record<Locale, string> = { en: 'Last updated December 22, 2026', fr: 'Mis à jour le 22 décembre 2026' };

export const policies: Record<PolicyName, Record<Locale, Policy>> = {
  returns: {
    en: {
      title: 'Return policy',
      lines: ['Returning', 'a pot'],
      description: 'Return an unused P’tit Pousse pot within 14 days for a refund. Broken, defective or wrong pots are replaced or refunded for free.',
      sections: [
        { heading: 'If you change your mind', paragraphs: ['You can return a pot within 14 days of delivery or pickup, for any reason.'], list: ['The pot must be unused: no soil, water or plant has been in it.', 'You pay return shipping, or drop it off free in Montréal.', 'We refund the price of the pot, but not the original shipping.'] },
        { heading: 'If something is wrong', paragraphs: ['If your pot arrives broken or defective, or it is the wrong one, email us a photo within 14 days. We will replace it or refund it for free, shipping included.', 'If a defect shows up later, write to us and we will help.'] },
        { heading: 'Returning part of a set', paragraphs: ['If you bought a set and return only some of the pots, we refund what you paid minus the regular price of the pots you keep.', 'For example, a set of 3 costs $44.99 and a set of 2 costs $34.99. If you return one pot from a set of 3, you get $10 back.'] },
        { heading: 'How to return a pot', paragraphs: ['Email us before you send anything. Include your name, the email you ordered with and the reason. We will reply with where to send it, or a time to drop it off in Montréal.'] },
        { heading: 'Your refund', paragraphs: ['Once we have the pot and have checked it, we refund the card or payment method you used. Your bank may take a few more days to show it.'] },
        { heading: 'Your legal rights', paragraphs: ['This policy adds to the rights you have under consumer protection law where you live. It does not replace them.'] },
      ],
    },
    fr: {
      title: 'Politique de retour',
      lines: ['Retourner', 'un pot'],
      description: 'Retournez un pot P’tit Pousse non utilisé dans les 14 jours pour un remboursement. Un pot brisé, défectueux ou erroné est remplacé ou remboursé sans frais.',
      sections: [
        { heading: 'Si vous changez d’avis', paragraphs: ['Vous pouvez retourner un pot dans les 14 jours suivant la livraison ou le ramassage, peu importe la raison.'], list: ['Le pot ne doit pas avoir servi : ni terre, ni eau, ni plante.', 'Vous payez le retour, ou vous le déposez gratuitement à Montréal.', 'Nous remboursons le prix du pot, mais pas la livraison initiale.'] },
        { heading: 'Si quelque chose ne va pas', paragraphs: ['Si votre pot arrive brisé ou défectueux, ou si ce n’est pas le bon, envoyez-nous une photo par courriel dans les 14 jours. Nous le remplacerons ou le rembourserons sans frais, livraison comprise.', 'Si un défaut apparaît plus tard, écrivez-nous et nous vous aiderons.'] },
        { heading: 'Retourner une partie d’un lot', paragraphs: ['Si vous avez acheté un lot et retournez seulement certains pots, nous remboursons ce que vous avez payé, moins le prix courant des pots gardés.', 'Par exemple, un lot de 3 coûte 44,99 $ et un lot de 2 coûte 34,99 $. Si vous retournez un pot d’un lot de 3, vous recevez 10 $.'] },
        { heading: 'Comment retourner un pot', paragraphs: ['Écrivez-nous avant d’envoyer quoi que ce soit. Indiquez votre nom, le courriel de la commande et la raison. Nous vous dirons où l’envoyer, ou quand le déposer à Montréal.'] },
        { heading: 'Votre remboursement', paragraphs: ['Une fois le pot reçu et vérifié, nous remboursons la carte ou le mode de paiement utilisé. Votre banque peut prendre quelques jours de plus pour l’afficher.'] },
        { heading: 'Vos droits', paragraphs: ['Cette politique s’ajoute aux droits que vous donne la loi sur la protection du consommateur là où vous vivez. Elle ne les remplace pas.'] },
      ],
    },
  },
  privacy: {
    en: {
      title: 'Privacy policy',
      contact: { role: 'Person in charge of personal information', name: 'Yuchen Wu', email: 'thomasyuchen2010@gmail.com' },
      lines: ['Your', 'privacy'],
      description: 'What P’tit Pousse collects when you visit, order or join the waitlist, who handles it, and how to see, correct or delete it.',
      sections: [
        { heading: 'Who we are', paragraphs: ['P’tit Pousse is a student company in Montréal, Québec, run with JA Québec. Yuchen Wu is the person in charge of protecting the personal information described here. The email address is at the bottom of this page.'] },
        { heading: 'What we collect', list: ['When you order: your name, email, phone number, billing address, shipping address if we ship to you, and what you bought.', 'When you pay: Stripe collects your card details. We never see or keep your full card number.', 'When you pick up in Montréal: the time you chose, with your name, email and phone number.', 'When you join the Screen waitlist: your name, email, phone number, how many you want, and any note you add.', 'When you email us: your address and what you write.', 'When you visit: pages viewed, the site you came from, page speed, type of device and browser, and approximate location.'] },
        { heading: 'Why we use it', paragraphs: ['We use it to take payment, make and deliver your order, arrange pickup, handle returns, answer you, tell you when Screen launches, and see which pages are useful. We do not sell your personal information.'] },
        { heading: 'Who handles it for us', list: ['Stripe: payments', 'Supabase: pickup bookings and the waitlist', 'Resend: pickup confirmation emails', 'Vercel: hosting, visit counts and page speed', 'Google: fonts and our email inboxes', 'jsDelivr: the code that draws the 3D pot', 'Canada Post or another carrier: your name and address, to deliver your order'], paragraphs: ['These companies may store or process information outside Québec, including in the United States, where other laws apply. They have their own privacy policies.'] },
        { heading: 'Cookies and storage', paragraphs: ['Your cart is saved in your own browser. We do not use Google Analytics or advertising cookies. Vercel counts visits for us without cookies. Stripe may use its own cookies on its payment page.'] },
        { heading: 'The Screen app', paragraphs: ['If you chat with Screen’s AI, your message is sent through OpenRouter to an AI model that writes the reply. We do not save your messages in our database. We save an identifier for your device and how many messages it sent that day, to apply the daily limit. Please do not share personal details in the chat.'] },
        { heading: 'How long we keep it', paragraphs: ['We keep order records as long as tax and accounting rules require. We keep waitlist details until we have written to you about the launch, or until you ask us to remove you. We keep pickup details and emails only as long as we need them for your order or question.'] },
        { heading: 'Your choices', paragraphs: ['You can ask to see the information we have about you, get a copy, correct it, delete it, or withdraw your consent. Email us and we will reply within 30 days. We may need to keep some records if the law requires it.', 'If you are not satisfied with our answer, you can complain to the Commission d’accès à l’information du Québec, or to the Privacy Commissioner of Canada.'] },
        { heading: 'Children', paragraphs: ['If you are under 14, ask a parent or guardian before giving us any information.'] },
        { heading: 'Changes', paragraphs: ['If we change this policy, we will update this page and its date.'] },
      ],
    },
    fr: {
      title: 'Politique de confidentialité',
      contact: { role: 'Responsable de la protection des renseignements personnels', name: 'Yuchen Wu', email: 'thomasyuchen2010@gmail.com' },
      lines: ['Votre vie', 'privée'],
      description: 'Ce que P’tit Pousse recueille quand vous visitez, commandez ou rejoignez la liste d’attente, qui le traite, et comment le consulter, le corriger ou le supprimer.',
      sections: [
        { heading: 'Qui nous sommes', paragraphs: ['P’tit Pousse est une entreprise étudiante de Montréal, au Québec, avec JA Québec. Yuchen Wu est la personne responsable de la protection des renseignements personnels décrits ici. L’adresse courriel se trouve au bas de cette page.'] },
        { heading: 'Ce que nous recueillons', list: ['Quand vous commandez : votre nom, courriel, numéro de téléphone, adresse de facturation, adresse de livraison s’il y a lieu, et vos achats.', 'Quand vous payez : Stripe recueille les données de votre carte. Nous ne voyons ni ne gardons jamais son numéro complet.', 'Quand vous ramassez à Montréal : l’heure choisie, avec votre nom, courriel et numéro de téléphone.', 'Quand vous rejoignez la liste d’attente du Screen : votre nom, courriel, numéro de téléphone, la quantité voulue et votre note, s’il y a lieu.', 'Quand vous nous écrivez : votre adresse et votre message.', 'Quand vous visitez le site : pages vues, site de provenance, vitesse des pages, type d’appareil et de navigateur, et emplacement approximatif.'] },
        { heading: 'Pourquoi nous les utilisons', paragraphs: ['Nous les utilisons pour encaisser le paiement, fabriquer et livrer votre commande, organiser le ramassage, traiter les retours, vous répondre, vous annoncer la sortie du Screen et savoir quelles pages sont utiles. Nous ne vendons pas vos renseignements personnels.'] },
        { heading: 'Qui les traite pour nous', list: ['Stripe : paiements', 'Supabase : ramassages et liste d’attente', 'Resend : courriels de confirmation de ramassage', 'Vercel : hébergement, nombre de visites et vitesse des pages', 'Google : polices et nos boîtes courriel', 'jsDelivr : le code qui dessine le pot en 3D', 'Postes Canada ou un autre transporteur : votre nom et adresse, pour livrer votre commande'], paragraphs: ['Ces entreprises peuvent conserver ou traiter des renseignements hors du Québec, y compris aux États-Unis, où d’autres lois s’appliquent. Elles ont leurs propres politiques de confidentialité.'] },
        { heading: 'Témoins et stockage', paragraphs: ['Votre panier est enregistré dans votre propre navigateur. Nous n’utilisons ni Google Analytics ni témoins (cookies) publicitaires. Vercel compte les visites pour nous sans témoins. Stripe peut utiliser ses propres témoins sur sa page de paiement.'] },
        { heading: 'L’appli du Screen', paragraphs: ['Si vous discutez avec l’IA du Screen, votre message passe par OpenRouter vers un modèle d’IA qui écrit la réponse. Nous n’enregistrons pas vos messages dans notre base de données. Nous gardons un identifiant de votre appareil et le nombre de messages envoyés ce jour-là, pour appliquer la limite quotidienne. Évitez de donner des renseignements personnels dans la discussion.'] },
        { heading: 'Combien de temps nous les gardons', paragraphs: ['Nous gardons les dossiers de commande aussi longtemps que les règles fiscales et comptables l’exigent. Nous gardons les coordonnées de la liste d’attente jusqu’à ce que nous vous ayons écrit au sujet du lancement, ou jusqu’à ce que vous demandiez d’en être retiré. Nous gardons les détails de ramassage et les courriels seulement le temps nécessaire à votre commande ou à votre question.'] },
        { heading: 'Vos choix', paragraphs: ['Vous pouvez demander à voir les renseignements que nous avons sur vous, à en recevoir une copie, à les corriger, à les supprimer, ou retirer votre consentement. Écrivez-nous et nous répondrons dans les 30 jours. Nous devrons peut-être garder certains dossiers si la loi l’exige.', 'Si notre réponse ne vous satisfait pas, vous pouvez porter plainte à la Commission d’accès à l’information du Québec, ou au Commissariat à la protection de la vie privée du Canada.'] },
        { heading: 'Enfants', paragraphs: ['Si vous avez moins de 14 ans, demandez à un parent ou à un tuteur avant de nous donner des renseignements.'] },
        { heading: 'Modifications', paragraphs: ['Si nous modifions cette politique, nous mettrons à jour cette page et sa date.'] },
      ],
    },
  },
};
