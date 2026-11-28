import Script from 'next/script';

/**
 * GA4 via gtag.js. Set NEXT_PUBLIC_GA_MEASUREMENT_ID (G-XXXXXXXX) in
 * .env.local and Vercel → Project → Settings → Environment Variables.
 * Skipped when GTM is active (default) so GA4 is not loaded twice —
 * configure the GA4 tag inside the GTM container instead.
 */
export default function GoogleAnalytics() {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || 'GTM-KTS2GR56';
  if (gtmId) return null;

  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-config" strategy="afterInteractive">
        {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}', { anonymize_ip: true });
        `.trim()}
      </Script>
    </>
  );
}
