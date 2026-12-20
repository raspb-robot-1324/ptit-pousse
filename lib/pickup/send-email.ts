import 'server-only';

import type { Locale } from '@/lib/i18n/ui';
import { pickupCalendar } from '@/lib/pickup/calendar';
import { pickupDetails } from '@/lib/pickup/details';
import { PICKUP_TZ } from '@/lib/pickup/hours';
import { siteConfig } from '@/lib/site-config';

export async function sendPickupEmail({
  apiKey, recipient, start, createdAt, orderId, locale,
}: {
  apiKey: string;
  recipient: string;
  start: Date;
  createdAt: Date;
  orderId: string;
  locale: Locale;
}) {
  const from = process.env.PICKUP_EMAIL_FROM?.trim();
  const { address, instructions } = pickupDetails(locale);
  if (!from || !address) {
    throw new Error('PICKUP_EMAIL_FROM and PICKUP_ADDRESS are required to send pickup emails.');
  }

  const fr = locale === 'fr';
  const time = new Intl.DateTimeFormat(fr ? 'fr-CA' : 'en-CA', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: PICKUP_TZ,
  }).format(start);
  const text = [
    fr ? 'Votre ramassage P’tit Pousse est confirmé.' : 'Your P’tit Pousse pickup is confirmed.',
    `${time} (Montréal)`,
    address,
    ...(instructions ? [instructions] : []),
    fr
      ? 'Ouvrez le fichier .ics joint pour ajouter le rendez-vous à votre calendrier. Répondez à ce courriel si vous avez une question.'
      : 'Open the attached .ics file to add the appointment to your calendar. Reply to this email if you have any questions.',
  ].join('\n\n');
  const calendar = pickupCalendar({ start, orderId, locale, createdAt, address, instructions });
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `pickup-confirmation/${orderId}`,
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      reply_to: siteConfig.links.email,
      subject: fr ? 'Ramassage confirmé · P’tit Pousse' : 'Pickup confirmed · P’tit Pousse',
      text,
      attachments: [{
        filename: 'ptit-pousse-pickup.ics',
        content: Buffer.from(calendar, 'utf8').toString('base64'),
      }],
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Resend rejected the pickup email (HTTP ${response.status}).`);
}
