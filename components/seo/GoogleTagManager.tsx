import Script from 'next/script';
import { GTM_ID } from '@/lib/gtm';


/**
 * Google Tag Manager. Loads once in the root layout; app/[locale]/route.ts adds it to the home page.
 * Prefer firing GA4 from inside GTM — leave NEXT_PUBLIC_GA_MEASUREMENT_ID
 * empty so the separate gtag snippet does not double-count.
 */
export function GoogleTagManager() {
  return (
    <Script id="gtm" strategy="afterInteractive">
      {`
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');
      `.trim()}
    </Script>
  );
}

/** Required noscript fallback — place immediately after `<body>`. */
export function GoogleTagManagerNoscript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: 'none', visibility: 'hidden' }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
