'use client';

import { useEffect } from 'react';
import { useStore } from '@/components/store/StoreProvider';

export default function ClearCart() {
  const { clear } = useStore();
  useEffect(() => clear(), [clear]);
  return null;
}
