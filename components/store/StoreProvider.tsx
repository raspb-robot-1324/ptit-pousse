'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { lineCents } from '@/lib/commerce/bundles';
import { isCustomSize } from '@/lib/commerce/custom';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

export interface CartLine {
  /** `${variantId}:${finishId}`. For a custom pot, finishId is its width. */
  key: string;
  variantId: string;
  variantName: string;
  sku: string;
  finishId: string;
  finishName: string;
  unitCents: number;
  qty: number;
  /** Model key so the cart can draw the right module. */
  model: 'core' | 'tower' | 'screen';
  /** Width in cm, for a custom pot (variant C). */
  sizeCm?: number;
}

export interface StoreState {
  open: boolean;
  setOpen: (v: boolean) => void;
  lines: CartLine[];
  add: (line: Omit<CartLine, 'key'>) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotalCents: number;
  shippingId: string;
  setShippingId: (id: string) => void;
  shippingCents: number;
  totalCents: number;
  /** Last article added — used to focus the drawer. */
  lastAdded: string | null;
  /** False until localStorage cart has been read (avoid empty-cart redirects). */
  hydrated: boolean;
}

const CartContext = createContext<StoreState | null>(null);
const STORAGE_KEY = 'pp.cart.v2';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [shippingId, setShippingId] = useState<string>(siteConfig.commerce.shipping[0].id);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { lines?: CartLine[]; shippingId?: string };
        if (Array.isArray(parsed.lines)) {
          setLines(
            parsed.lines
              .filter(
                (l) =>
                  l.variantId === 'C'
                    ? isCustomSize(l.sizeCm)
                    : (l.variantId === 'A' || l.variantId === 'B') &&
                      (l.sku === 'CORE' || l.sku === 'SCREEN' || l.sku === 'PP-A' || l.sku === 'PP-B'),
              )
              // A saved cart may hold an old price; Stripe charges the current one.
              .map((l) => ({
                ...l,
                unitCents: l.sizeCm
                  ? lineCents(l.variantId, 1, l.sizeCm)
                  : product.variants.find((v) => v.id === l.variantId)?.priceCents ?? l.unitCents,
              })),
          );
        }
        if (parsed.shippingId) setShippingId(parsed.shippingId);
      }
    } catch {
      /* a corrupted draft is not worth a broken page */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, shippingId }));
    } catch {
      /* private mode */
    }
  }, [lines, shippingId, hydrated]);

  const add = useCallback((line: Omit<CartLine, 'key'>) => {
    const key = `${line.variantId}:${line.finishId}`;
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) {
        return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(99, l.qty + line.qty) } : l));
      }
      return [...prev, { ...line, key }];
    });
    setLastAdded(key);
    setOpen(true);
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(99, qty) } : l)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<StoreState>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotalCents = lines.reduce((n, l) => n + lineCents(l.variantId, l.qty, l.sizeCm), 0);
    const tier = siteConfig.commerce.shipping.find((s) => s.id === shippingId);
    const shippingCents = count === 0 ? 0 : (tier?.priceCents ?? 0);
    return {
      open,
      setOpen,
      lines,
      add,
      remove,
      setQty,
      clear,
      count,
      subtotalCents,
      shippingId,
      setShippingId,
      shippingCents,
      totalCents: subtotalCents + shippingCents,
      lastAdded,
      hydrated,
    };
  }, [open, lines, add, remove, setQty, clear, shippingId, lastAdded, hydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useStore(): StoreState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

export function formatCad(cents: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
