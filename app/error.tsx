'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import StatusPage from '@/components/chrome/StatusPage';
import { ArrowIcon } from '@/components/ui/Icons';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app-error]', error);
  }, [error]);

  return (
    <StatusPage
      eyebrow="Something went wrong"
      code={error.digest ? `ref ${error.digest.slice(0, 8)}` : 'error'}
      title={
        <>
          The page stumbled. <em>Try again.</em>
        </>
      }
      body={
        <p>
          A temporary fault stopped this view. Your cart is saved in this browser. Retry, or go back to the shop —
          nothing is lost on our end from a display error alone.
        </p>
      }
      actions={
        <>
          <button type="button" className="btn btn-primary btn-cta" onClick={reset}>
            Try again <ArrowIcon dir="ne" />
          </button>
          <Link href="/" className="text-link">
            Home →
          </Link>
          <Link href="/#shop" className="text-link">
            Shop →
          </Link>
        </>
      }
    />
  );
}
