'use client';

import { useEffect } from 'react';
import ErrorPage from '@/components/order/ErrorPage';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[app-error]', error);
  }, [error]);
  return <ErrorPage reset={reset} />;
}
