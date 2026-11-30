'use client';

import { useEffect } from 'react';

/**
 * Root-layout crash boundary. Must render its own <html>/<body> because the
 * root layout is unavailable when this runs. Inline styles only — the app
 * stylesheet may be unavailable when this fires.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[global-error]', error);
  }, [error]);

  return (
    <html lang="en-CA">
      <body style={{ margin: 0, background: '#f7f7f7', color: '#000', fontFamily: 'Source Sans 3, Helvetica Neue, Helvetica, Arial, sans-serif' }}>
        <main
          style={{
            minHeight: '100svh',
            display: 'flex',
            alignItems: 'center',
            padding: 'clamp(2rem, 8vh, 5rem) clamp(1rem, 4vw, 3rem)',
          }}
        >
          <div style={{ maxWidth: '36rem' }}>
            <p style={{ fontSize: '0.75rem', opacity: 0.55, margin: '0 0 1rem' }}>P’tit Pousse · critical error</p>
            <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.4rem)', letterSpacing: '-0.04em', lineHeight: 0.98, fontWeight: 500, margin: 0 }}>
              The site could not load.
            </h1>
            <p style={{ marginTop: '1.25rem', lineHeight: 1.4, maxWidth: '42ch' }}>
              Something broke before the page could render. Retry, or come back shortly. Your cart data in this browser
              is usually still intact.
            </p>
            {error.digest && (
              <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', opacity: 0.5 }}>
                Ref {error.digest.slice(0, 12)}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
              <button
                type="button"
                onClick={reset}
                style={{
                  minHeight: '2.8rem',
                  padding: '0.85rem 1.6rem',
                  borderRadius: '3.4rem',
                  border: '1px solid #000',
                  background: '#000',
                  color: '#f7f7f7',
                  cursor: 'pointer',
                  font: 'inherit',
                }}
              >
                Try again
              </button>
              <a
                href="/"
                style={{
                  minHeight: '2.8rem',
                  padding: '0.85rem 1.4rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: '3.4rem',
                  border: '1px solid #000',
                  color: 'inherit',
                  textDecoration: 'none',
                }}
              >
                Home
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
