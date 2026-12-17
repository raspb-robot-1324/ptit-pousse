'use client';

import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { product, type ProductCatalog } from '@/lib/product-data';
import { productFr } from '@/lib/i18n/product-fr';
import { translator, ui, type Locale, type UiCopy, LOCALE_HTML } from '@/lib/i18n/ui';

interface LocaleState {
  locale: Locale;
  product: ProductCatalog;
  ui: UiCopy;
  formatMoney: (cents: number, digits?: number) => string;
}

const LocaleContext = createContext<LocaleState | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = LOCALE_HTML[locale];
    root.dataset.locale = locale;
  }, [locale]);

  const value = useMemo<LocaleState>(() => {
    const catalog = locale === 'fr' ? productFr : product;
    const copy = ui[locale];
    const tag = locale === 'fr' ? 'fr-CA' : 'en-CA';
    return {
      locale,
      product: catalog,
      ui: copy,
      formatMoney: (cents: number, digits = 0) =>
        new Intl.NumberFormat(tag, {
          style: 'currency',
          currency: 'CAD',
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(cents / 100),
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleState {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside <LocaleProvider>');
  return ctx;
}

export function useProduct(): ProductCatalog {
  return useLocale().product;
}

export function useUi(): UiCopy {
  return useLocale().ui;
}

export function useT() {
  return translator(useLocale().locale);
}
