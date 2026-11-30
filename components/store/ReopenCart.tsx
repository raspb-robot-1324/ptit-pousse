'use client';

import { useEffect } from 'react';
import { useStore } from '@/components/store/StoreProvider';
import { getLenis } from '@/lib/lenis';

/** After abandoning Stripe, restore scroll and open the saved cart. */
export default function ReopenCart({ open = true }: { open?: boolean }) {
  const { setOpen, hydrated } = useStore();

  useEffect(() => {
    getLenis()?.start();
  }, []);

  useEffect(() => {
    if (!hydrated || !open) return;
    setOpen(true);
  }, [hydrated, open, setOpen]);

  return null;
}
