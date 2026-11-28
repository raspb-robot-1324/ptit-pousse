'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { product, type ProductCatalog } from '@/lib/product-data';
import { productFr } from '@/lib/i18n/product-fr';
import { ui, type Locale, type UiCopy, LOCALE_HTML } from '@/lib/i18n/ui';

const STORAGE_KEY = 'pp.locale';

interface LocaleState {
  locale: Locale;
  setLocale: (l: Locale) => void;
  product: ProductCatalog;
  ui: UiCopy;
  formatMoney: (cents: number, digits?: number) => string;
}

const LocaleContext = createContext<LocaleState | null>(null);

function readStored(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === 'fr' || v === 'en') return v;
  } catch {
    /* private mode */
  }
  return 'en';
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocaleState(readStored());
    setReady(true);
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.lang = LOCALE_HTML[locale];
    root.dataset.locale = locale;
  }, [locale, ready]);

  const value = useMemo<LocaleState>(() => {
    const catalog = locale === 'fr' ? productFr : product;
    const copy = ui[locale];
    const tag = locale === 'fr' ? 'fr-CA' : 'en-CA';
    return {
      locale,
      setLocale,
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
  }, [locale, setLocale]);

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
