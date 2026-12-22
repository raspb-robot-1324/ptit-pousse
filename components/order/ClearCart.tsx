'use client';

import { useEffect } from 'react';
import { useStore } from '@/components/store/StoreProvider';

export default function ClearCart() {
  const { clear, hydrated } = useStore();
  // Wait for the saved cart to load first, or loading it would bring the paid order back.
  useEffect(() => {
    if (hydrated) clear();
  }, [clear, hydrated]);
  return null;
}
