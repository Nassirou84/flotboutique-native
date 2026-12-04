import * as SecureStore from 'expo-secure-store';
import { useEffect, useSyncExternalStore } from 'react';

/**
 * The last products the customer opened, newest first, kept on the device (it survives restarts and is not tied
 * to an account). Each product has its own key, and the list holds only their ids, so no single value gets near
 * the secure store's size limit.
 */
const MAX_PRODUCTS = 5;
const INDEX_KEY = 'flot.viewed.ids';
const productKey = (id: number) => `flot.viewed.${id}`;

export type ViewedProduct = { id: number; slug: string; name: string; brand?: string; image?: string };

let products: ViewedProduct[] = [];
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

const set = (next: ViewedProduct[]) => {
  products = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const readIds = async (): Promise<number[]> => {
  const stored = await SecureStore.getItemAsync(INDEX_KEY);
  const parsed: unknown = stored ? JSON.parse(stored) : [];
  return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
};

const load = () => {
  loading ??= (async () => {
    try {
      const stored = await Promise.all(
        (await readIds()).map(async (id) => {
          const value = await SecureStore.getItemAsync(productKey(id));
          return value ? (JSON.parse(value) as ViewedProduct) : null;
        }),
      );
      // A product opened while this was reading is already first in `products`: keep it.
      const fromDisk = stored.filter((p): p is ViewedProduct => p !== null && !products.some((q) => q.id === p.id));
      set([...products, ...fromDisk].slice(0, MAX_PRODUCTS));
    } catch {
      // Unreadable storage: start from an empty history.
    }
    loaded = true;
  })();
  return loading;
};

/** Puts the product first in the history (once), keeps the last 5 and persists them (best effort). */
export const recordViewedProduct = async (product: ViewedProduct) => {
  // The stored history first, so recording never overwrites it.
  await load();
  const next = [product, ...products.filter((p) => p.id !== product.id)];
  const dropped = next.slice(MAX_PRODUCTS);
  set(next.slice(0, MAX_PRODUCTS));
  try {
    await SecureStore.setItemAsync(productKey(product.id), JSON.stringify(product));
    await SecureStore.setItemAsync(INDEX_KEY, JSON.stringify(products.map((p) => p.id)));
    await Promise.all(dropped.map((p) => SecureStore.deleteItemAsync(productKey(p.id))));
  } catch {
    // Not persisted: kept for this session only.
  }
};

/** The recently viewed products, newest first; `loaded` is false until the stored history has been read. */
export function useRecentlyViewed() {
  const current = useSyncExternalStore(subscribe, () => products, () => products);

  useEffect(() => {
    if (!loaded) load();
  }, []);

  return current;
}
