'use client';

import { useEffect } from 'react';
import { useStore } from '@/components/store/StoreProvider';
import { getLenis } from '@/lib/lenis';

/** After abandoning Stripe, restore scroll; optionally reopen the saved cart. */
export default function ReopenCart({ open = true }: { open?: boolean }) {
  const { setOpen, hydrated } = useStore();

  useEffect(() => {
    getLenis()?.start();
    return () => {
      // Leaving cancel toward the homepage — don't leave Lenis locked if the cart closes with the route.
      getLenis()?.start();
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !open) return;
    // Defer open so Motion can finish rebinding on the cancel route first.
    const id = window.setTimeout(() => setOpen(true), 0);
    return () => window.clearTimeout(id);
  }, [hydrated, open, setOpen]);

  return null;
}
